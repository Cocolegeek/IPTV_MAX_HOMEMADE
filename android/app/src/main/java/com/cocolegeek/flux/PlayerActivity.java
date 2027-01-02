package com.cocolegeek.flux;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioManager;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.GestureDetector;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.media3.common.PlaybackParameters;
import android.graphics.drawable.StateListDrawable;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import androidx.media3.common.TrackSelectionOverride;
import androidx.media3.common.TrackSelectionParameters;
import androidx.media3.common.Tracks;
import androidx.media3.common.Format;
import androidx.media3.extractor.DefaultExtractorsFactory;
import androidx.media3.extractor.ts.DefaultTsPayloadReaderFactory;
import java.util.Locale;
import java.util.TreeSet;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.WindowManager;
import android.widget.Toast;
import androidx.annotation.OptIn;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.media3.common.AudioAttributes;
import androidx.media3.common.C;
import androidx.media3.common.MediaItem;
import androidx.media3.common.MediaMetadata;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.Timeline;
import androidx.media3.common.text.Cue;
import androidx.media3.common.text.CueGroup;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.datasource.DataSource;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.datasource.HttpDataSource;
import androidx.media3.exoplayer.DefaultLoadControl;
import androidx.media3.exoplayer.upstream.DefaultLoadErrorHandlingPolicy;
import androidx.media3.exoplayer.DefaultRenderersFactory;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.Renderer;
import androidx.media3.exoplayer.text.TextOutput;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;
import androidx.media3.ui.AspectRatioFrameLayout;
import androidx.media3.ui.CaptionStyleCompat;
import androidx.media3.ui.SubtitleView;
import androidx.media3.ui.PlayerView;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Proxy;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.List;
import org.videolan.libvlc.util.VLCVideoLayout;

/**
 * Lecteur plein écran : interface épurée, gestes (tactile) et télécommande (TV). Les adresses ne sont ni affichées ni journalisées.
 * La même interface sert aux deux moteurs : ExoPlayer ici, VLC dans {@link VlcPlayerActivity}.
 */
@OptIn(markerClass = UnstableApi.class)
public class PlayerActivity extends AppCompatActivity {
    static final int RED = 0xFFE5322D;
    private Player player;
    private PlayerView view; // image ExoPlayer (null avec VLC)
    private VLCVideoLayout vlcVideo; // image VLC (null avec ExoPlayer)
    private VlcPlayer vlc; // le même objet que player quand le moteur est VLC
    private int vlcResize = AspectRatioFrameLayout.RESIZE_MODE_FIT;
    private long startedAt; // ouverture du lecteur, pour le journal FluxStart
    private boolean everReady; // la lecture a démarré au moins une fois
    private SubtitleView subs;
    private boolean live;
    private int index;
    private long position;
    private long lastDuration; // dernière durée connue du titre `lastDurationIndex` (le lecteur l'oublie tant qu'il recharge)
    private int lastDurationIndex = -1;
    private long sentAt;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private View top;
    private View bottom;
    private TextView titleView;
    private TextView timeView;
    private TextView durView;
    private TextView liveBadge;
    private Icon liveRew, liveFwd;
    private Icon playIcon;
    private Icon prevIcon;
    private Icon nextIcon;
    private LinearLayout centerRow;
    private TextView seekBubble;
    private final Runnable bubbleHide = () -> seekBubble.setVisibility(View.GONE);
    private TextView hud;
    private ProgressBar spinner;
    private Bar bar;
    private boolean controls = true;
    private boolean zoomed;
    private AudioManager audio;

    // Gestes
    private GestureDetector taps;
    private ScaleGestureDetector pinch;
    private int mode; // 0 aucun, 1 seek, 2 volume, 3 luminosité, 4 barre
    private float startVolume;
    private float startBright;
    private long seekFrom;
    private long seekTo;
    private boolean scaling;
    private boolean fast;
    private ScrollView panel;
    private LinearLayout nextCard;
    private TextView nextTitle;
    private TextView nextCount;
    private int nextDismissed = -1;
    private TextView nextIgnore;
    private TextView nextGo;
    private android.graphics.drawable.ClipDrawable nextFill;
    // Générique : durée de l'intro et début du générique de fin appris par série (valeurs reçues de l'application, renvoyées à la fermeture).
    /** Télévision : bouton où atterrit « bas » (Audio et sous-titres) quand on passe des touches de lecture aux boutons. */
    private View tvTool;
    private View otherPill; // pastille « Autres… » (télévision) : le focus y revient à la fermeture de la barre
    // Télévision, film ou série : commandes façon Netflix (icônes en haut à gauche, titre en haut à droite, lecture + barre en bas, choix de langue en boutons).
    private boolean tvVod;
    /** Télévision, direct : même mise en page que film / série. Flèches et OK servent seulement aux boutons ; Retour ou « Chaînes » pour changer de chaîne. */
    private boolean tvLive;
    /** Direct sur télévision : vrai quand les commandes ont été appelées à la télécommande, faux pour le bandeau affiché tout seul. */
    private boolean tvNav;
    private boolean liveWake; // direct : l'appui en cours a fait apparaître les commandes
    private boolean liveList; // direct : plusieurs chaînes dans la liste
    /** Direct : programme en cours de chaque chaîne, « début|fin|titre » (heures en secondes), "" si inconnu ; complété par l'application pendant la lecture. */
    private String[] progs = new String[0];
    private long progAskAt;
    private int progAskCh = -1;
    private static java.lang.ref.WeakReference<PlayerActivity> showing = new java.lang.ref.WeakReference<>(null);
    private boolean seriesMode;
    private TextView epiView;
    private TextView topLabel;
    private LinearLayout topIcons;
    private Icon topNext;
    private LinearLayout pills;
    private String pillSig = "";
    private String[] heads;
    private String[] epis;
    private String[] stills;
    private String[] plots;
    private int[] pcts = new int[0]; // avancement de chaque épisode (0 à 100)
    private int[] resumes = new int[0]; // secondes où reprendre un épisode choisi dans la liste (0 : début)
    private static final HashMap<String, Bitmap> STILLS = new HashMap<>(); // vignettes déjà chargées (panneau des épisodes)
    private static final ExecutorService STILL_POOL = Executors.newFixedThreadPool(3);
    private final ArrayList<Object[]> stillWait = new ArrayList<>(); // { ligne, adresse, image } : chargées seulement à l'approche de l'écran
    /** Panneau latéral : true = « Audio et sous-titres » (pistes seulement) ; false = réglages (qualité de l'image, sous-titres activés ou non…). */
    private View panelSel; // première ligne cochée du panneau : c'est elle qui reçoit la sélection à l'ouverture
    private View panelFrom; // bouton d'où le panneau a été ouvert (télévision) : la sélection y revient à la fermeture
    private boolean panelAv;
    // Télécommande : déplacement sur la barre de progression (position visée, validée au bout d'un instant ou par OK) + aperçu image.
    private boolean tvScrub;
    private long holdStart, holdLast;
    private long scrubPos;
    private LinearLayout previewBox;
    private ImageView previewImg;
    private TextView previewTime;
    private Frames frames; // une image toutes les 10 s, gardée en mémoire (voir Frames.java)
    private boolean framesOff, thumbsOn;
    private float dropCalm;
    private int dropSeen, dropFill, tickFill; // images perdues par la lecture, pendant la préparation des aperçus et hors d'elle
    private int frameShown = -1, frameDir = 1, frameGrab = -1;
    private long frameFrom;
    // Aperçu en direct : pendant un déplacement (doigt ou flèches) la vidéo elle-même suit la position visée (lecture en pause,
    // saut à l'image-clé la plus proche, un saut à la fois dès que l'image précédente est affichée) : aucune 2e connexion, aucun chargement d'aperçu.
    private boolean liveScrub, liveBusy, liveWasPlaying;
    private long liveTarget = -1, liveOrigin;
    private final Runnable liveFree = () -> {
        liveBusy = false;
        pumpLive();
    };
    private int scrubWait;
    /** Fin du déplacement : si une image d'aperçu est en route, on l'attend un peu (2,6 s au plus) pour qu'elle soit vue avant de sauter. */
    private void commitScrub() {
        if (tvScrub && !framesOff && frames != null && frames.busy() && scrubWait < 2600) {
            scrubWait += 150;
            handler.postDelayed(scrubCommit, 150);
            return;
        }
        android.util.Log.i("FluxSeek", "valide " + scrubPos + " / " + (player != null ? player.getDuration() : -1));
        endScrub(true);
    }
    private final Runnable scrubCommit = this::commitScrub;
    private int introLen;
    private int creditsLead;
    private int introStart = -1;
    /** Repères exacts de TheIntroDB, un jeu par élément de la liste : {début intro, fin intro, début résumé, fin résumé, début générique} en secondes, -1 = absent. */
    private double[][] marks = new double[0][];
    private double exTo = -1;
    private String exLabel = null;
    private int learnedIl = -1;
    private int learnedIs = -1;
    private int learnedCr = -1;
    /** « Passer l'intro » : bouton flottant, épisode où elle a été passée, durée en cours d'ajustement et heure du dernier geste (0 : aucun). */
    private TextView introBtn;
    private int introDone = -1;
    private double introCur;
    private long introAt;
    private boolean introOwn;
    // Direct : la liste reçue n'est qu'une fenêtre de la liste complète (« total » chaînes, à partir de « base ») ; numéros comptés dans la liste complète.
    private int base, total, lastChannel = -1, curChannel = -1, jump = -1;
    private String typed = "";
    private final Runnable typedGo = this::commitNumber;
    /** Décalage des sous-titres, en microsecondes (positif : plus tard). Lu par le fil de lecture. */
    private volatile long subDelayUs;
    private long nextShownAt = -1;
    private boolean episodesView;
    // Panneau « Épisodes » : saison affichée (null = celle de l'épisode en cours) et liste des saisons ouverte.
    private String viewSeason;
    private boolean seasonsView;
    private View seasonHead;
    private boolean autoNextOn = true;
    private boolean ended = false; // vidéo allée au bout : l'application propose la suite
    private LinearLayout panelList;
    /** Colonne en cours de remplissage (réglages en colonnes sur télévision) ; panelList sinon. */
    private LinearLayout target;
    private final java.util.ArrayList<View> panelRows = new java.util.ArrayList<>();
    private boolean panelCols;
    private String[] alts;
    // Chaînes en plusieurs qualités : une description JSON par élément de la liste ("" si une seule qualité).
    private String[] variantData;
    private JSONObject[] variantObj;
    private int[] variantCur;
    private final JSONObject picks = new JSONObject();
    private String origLang = "";
    private String audioMode = "auto";
    private String modeChosen = "";
    private boolean failed = false;
    private boolean noFallback;
    private final java.util.Set<Integer> retried = new java.util.HashSet<>();
    // Téléphone / tablette : commandes façon Netflix mobile (la télévision garde la mise en page à la télécommande).
    private boolean phone;
    private boolean locked;
    private boolean panelTap;
    private LinearLayout unlockBtn;
    private Slider lum;
    private FrameLayout langDlg;
    private LinearLayout langAudio;
    private LinearLayout langSubs;
    private Pick pickA;
    private Pick pickS;
    private final Runnable unlockHide = () -> unlockBtn.setVisibility(View.GONE);

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            refresh();
            keepFrame();
            if (!liveScrub && !tvScrub && System.currentTimeMillis() - sentAt > 10000) sendProgress();
            handler.postDelayed(this, 500);
        }
    };
    private final Runnable autoHide = () -> {
        if (player != null && player.isPlaying()) showControls(false);
    };
    private final Runnable hudHide = () -> hud.setVisibility(View.GONE);

    private int dp(float v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()));
    }

    private TextView text(float sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setShadowLayer(6, 0, 1, 0x99000000);
        if (bold) t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
        return t;
    }

    private static GradientDrawable fade(boolean fromTop) {
        return new GradientDrawable(fromTop ? GradientDrawable.Orientation.TOP_BOTTOM : GradientDrawable.Orientation.BOTTOM_TOP,
                new int[] {0xB3000000, 0x00000000});
    }

    /** Taille, couleur et fond des sous-titres, choisis dans les Réglages de l'application. */
    private void applySubtitleStyle() {
        String size = getIntent().getStringExtra("subSize");
        String color = getIntent().getStringExtra("subColor");
        String bg = getIntent().getStringExtra("subBg");
        float f = 0.0533f;
        if ("s".equals(size)) f = 0.045f;
        else if ("l".equals(size)) f = 0.068f;
        else if ("xl".equals(size)) f = 0.085f;
        int fg = "yellow".equals(color) ? 0xFFFFD60A : "cyan".equals(color) ? 0xFF4FD8FF : "green".equals(color) ? 0xFF5EE07A : Color.WHITE;
        String font = getIntent().getStringExtra("subFont");
        android.graphics.Typeface face = android.graphics.Typeface.create("serif".equals(font) ? "serif" : "mono".equals(font) ? "monospace" : "sans-serif",
                getIntent().getBooleanExtra("subBold", false) ? android.graphics.Typeface.BOLD : android.graphics.Typeface.NORMAL);
        String pos = getIntent().getStringExtra("subPos");
        subs.setBottomPaddingFraction("low".equals(pos) ? 0.025f : "high".equals(pos) ? 0.16f : 0.07f);
        int back = Color.TRANSPARENT;
        int edge = CaptionStyleCompat.EDGE_TYPE_OUTLINE;
        if ("shadow".equals(bg)) edge = CaptionStyleCompat.EDGE_TYPE_DROP_SHADOW;
        else if ("box".equals(bg)) {
            back = 0xCC000000;
            edge = CaptionStyleCompat.EDGE_TYPE_NONE;
        }
        subs.setFractionalTextSize(f);
        subs.setStyle(new CaptionStyleCompat(fg, back, Color.TRANSPARENT, edge, Color.BLACK, face));
    }

    private void buildUi() {
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        if (vlcEngine()) {
            vlcVideo = new VLCVideoLayout(this);
            root.addView(vlcVideo, new FrameLayout.LayoutParams(-1, -1));
        } else {
            view = new PlayerView(this);
            view.setBackgroundColor(Color.BLACK);
            view.setUseController(false);
            view.setKeepContentOnPlayerReset(true);
            root.addView(view, new FrameLayout.LayoutParams(-1, -1));
            // Sous-titres : vue à part, posée sur tout l'écran (et non dans le cadre de l'image). En « Remplir » l'image dépasse
            // de l'écran et rognait les sous-titres ; ici ils gardent une position fixe, en bas, quel que soit le format.
            if (view.getSubtitleView() != null) view.getSubtitleView().setVisibility(View.GONE);
        }
        subs = new SubtitleView(this);
        subs.setApplyEmbeddedStyles(false);
        subs.setApplyEmbeddedFontSizes(false);
        applySubtitleStyle();
        root.addView(subs, new FrameLayout.LayoutParams(-1, -1));

        spinner = new ProgressBar(this);
        spinner.setIndeterminate(true);
        spinner.getIndeterminateDrawable().setColorFilter(RED, android.graphics.PorterDuff.Mode.SRC_IN);
        FrameLayout.LayoutParams sp = new FrameLayout.LayoutParams(dp(54), dp(54), Gravity.CENTER);
        root.addView(spinner, sp);

        tvVod = !phone && !live;
        tvLive = !phone && live;
        String[] queued0 = getIntent().getStringArrayExtra("titles");
        seriesMode = !live && queued0 != null && queued0.length > 1;
        final boolean channels = liveList = live && queued0 != null && queued0.length > 1;
        String[] pg = getIntent().getStringArrayExtra("progs");
        if (pg != null) progs = pg;
        if (tvLive) {
            // Commandes masquées : la sélection reste sur le fond.
            TvMode.focus(root);
            if (android.os.Build.VERSION.SDK_INT >= 26) root.setDefaultFocusHighlightEnabled(false);
        }
        heads = getIntent().getStringArrayExtra("heads");
        epis = getIntent().getStringArrayExtra("epis");
        stills = getIntent().getStringArrayExtra("stills");
        plots = getIntent().getStringArrayExtra("plots");
        pcts = ints("pcts");
        resumes = ints("resumes");
        // Haut : retour, titre, réglages
        FrameLayout t = new FrameLayout(this);
        t.setBackground(fade(true));
        if (!phone) {
            // Télévision : retour, puis -10 s et épisode suivant (film / série) ou -10 s (direct) en haut à gauche
            // (le nom de l'icône sélectionnée dessous) ; titre en haut à droite.
            t.setPadding(dp(40), dp(26), dp(40), dp(60));
            t.setClipChildren(false);
            t.setClipToPadding(false);
            LinearLayout left = new LinearLayout(this);
            left.setOrientation(LinearLayout.VERTICAL);
            left.setClipChildren(false);
            LinearLayout icons = topIcons = new LinearLayout(this);
            icons.setOrientation(LinearLayout.HORIZONTAL);
            icons.setClipChildren(false);
            topLabel = text(13, 0xCCFFFFFF, true);
            topLabel.setLetterSpacing(0.14f);
            topLabel.setText("OPTIONS");
            Icon back = new Icon(this, Icon.BACK);
            back.setOnClickListener(v -> finish());
            Icon rew = new Icon(this, Icon.REPLAY);
            rew.setOnClickListener(v -> {
                skip(-10000);
                showControls(true);
            });
            icons.addView(back, topIconParams());
            labelOnFocus(back, "Retour");
            icons.addView(rew, topIconParams()); // direct : en dernier, il n'existe que si la chaîne permet de reculer (rien ne se décale)
            labelOnFocus(rew, "Reculer de 10 s");
            if (live) { liveRew = rew; rew.setVisibility(View.INVISIBLE); }
            if (seriesMode) {
                topNext = new Icon(this, Icon.NEXT);
                topNext.setOnClickListener(v -> {
                    if (player != null && player.hasNextMediaItem()) { learnCreditsIfEarly(); player.seekToNextMediaItem(); }
                    showControls(true);
                });
                icons.addView(topNext, topIconParams());
                labelOnFocus(topNext, "Épisode suivant");
            }
            left.addView(icons, new LinearLayout.LayoutParams(-2, -2));
            LinearLayout.LayoutParams tl0 = new LinearLayout.LayoutParams(-2, -2);
            tl0.topMargin = dp(2);
            tl0.leftMargin = dp(6);
            left.addView(topLabel, tl0);
            t.addView(left, new FrameLayout.LayoutParams(-2, -2, Gravity.START | Gravity.TOP));
            LinearLayout right = new LinearLayout(this);
            right.setOrientation(LinearLayout.VERTICAL);
            right.setGravity(Gravity.END);
            titleView = text(22, Color.WHITE, true);
            titleView.setSingleLine(true);
            titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
            titleView.setGravity(Gravity.END);
            titleView.setMaxWidth(dp(460));
            epiView = text(16, 0xCCFFFFFF, false);
            epiView.setSingleLine(true);
            epiView.setEllipsize(android.text.TextUtils.TruncateAt.END);
            epiView.setGravity(Gravity.END);
            epiView.setMaxWidth(dp(460));
            epiView.setVisibility(View.GONE);
            right.addView(titleView, new LinearLayout.LayoutParams(-2, -2));
            right.addView(epiView, new LinearLayout.LayoutParams(-2, -2));
            t.addView(right, new FrameLayout.LayoutParams(-2, -2, Gravity.END | Gravity.TOP));
        } else {
            t.setPadding(dp(16), dp(12), dp(16), dp(36));
            Icon back = new Icon(this, Icon.BACK);
            back.setOnClickListener(v -> finish());
            t.addView(back, new FrameLayout.LayoutParams(dp(48), dp(48), Gravity.START | Gravity.CENTER_VERTICAL));
            titleView = text(18, Color.WHITE, true);
            titleView.setSingleLine(true);
            titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
            if (phone) titleView.setGravity(Gravity.CENTER_HORIZONTAL);
            FrameLayout.LayoutParams tp = new FrameLayout.LayoutParams(-1, -2, Gravity.CENTER_VERTICAL);
            tp.leftMargin = dp(60);
            tp.rightMargin = dp(60);
            LinearLayout names = new LinearLayout(this);
            names.setOrientation(LinearLayout.VERTICAL);
            names.addView(titleView, new LinearLayout.LayoutParams(-1, -2));
            if (live) { // programme en cours, sous le nom de la chaîne
                epiView = text(14, 0xCCFFFFFF, false);
                epiView.setSingleLine(true);
                epiView.setEllipsize(android.text.TextUtils.TruncateAt.END);
                epiView.setGravity(Gravity.CENTER_HORIZONTAL);
                epiView.setVisibility(View.GONE);
                names.addView(epiView, new LinearLayout.LayoutParams(-1, -2));
            }
            t.addView(names, tp);
            Icon gear = new Icon(this, Icon.GEAR);
            gear.setOnClickListener(v -> openPanel());
            t.addView(gear, new FrameLayout.LayoutParams(dp(48), dp(48), Gravity.END | Gravity.CENTER_VERTICAL));
        }
        top = t;
        root.addView(top, new FrameLayout.LayoutParams(-1, -2, Gravity.TOP));

        // Centre : précédent, -10 s, lecture/pause, +10 s, suivant
        centerRow = new LinearLayout(this);
        centerRow.setOrientation(LinearLayout.HORIZONTAL);
        centerRow.setGravity(Gravity.CENTER);
        prevIcon = new Icon(this, Icon.PREV);
        prevIcon.setOnClickListener(v -> {
            if (live) channel(true, true); else if (player != null && player.hasPreviousMediaItem()) player.seekToPreviousMediaItem();
            showControls(true);
        });
        centerRow.addView(prevIcon, new LinearLayout.LayoutParams(dp(52), dp(52)));
        {
            Icon rew = new Icon(this, phone ? Icon.REPLAY : Icon.SEEK_BACK);
            rew.setOnClickListener(v -> {
                skip(-10000);
                showControls(true);
            });
            LinearLayout.LayoutParams rl = new LinearLayout.LayoutParams(dp(phone ? 68 : 56), dp(phone ? 68 : 56));
            rl.leftMargin = dp(10);
            centerRow.addView(rew, rl);
            if (live && phone) { liveRew = rew; rew.setVisibility(View.INVISIBLE); } // place gardée : les autres boutons ne bougent pas
            else if (!phone) rew.setVisibility(View.GONE); // télécommande : on avance avec la barre (gauche / droite), plus de bouton -10 s
        }
        playIcon = new Icon(this, Icon.PAUSE);
        GradientDrawable disc = new GradientDrawable();
        disc.setShape(GradientDrawable.OVAL);
        disc.setColor(0x66000000);
        if (!phone) playIcon.setBackground(disc);
        playIcon.setOnClickListener(v -> {
            toggle();
            showControls(true);
        });
        LinearLayout.LayoutParams pl = new LinearLayout.LayoutParams(dp(phone ? 92 : 80), dp(phone ? 92 : 80));
        pl.leftMargin = dp(phone ? 40 : 18);
        pl.rightMargin = dp(phone ? 40 : 18);
        if (phone) centerRow.addView(playIcon, pl); // télévision : le bouton est dans la rangée du bas
        {
            Icon fwd = new Icon(this, phone ? Icon.FORWARD : Icon.SEEK_FWD);
            fwd.setOnClickListener(v -> {
                skip(10000);
                showControls(true);
            });
            LinearLayout.LayoutParams fl = new LinearLayout.LayoutParams(dp(phone ? 68 : 56), dp(phone ? 68 : 56));
            fl.rightMargin = dp(10);
            centerRow.addView(fwd, fl);
            if (live) { liveFwd = fwd; fwd.setVisibility(View.INVISIBLE); }
            else if (!phone) fwd.setVisibility(View.GONE);
        }
        nextIcon = new Icon(this, Icon.NEXT);
        nextIcon.setOnClickListener(v -> {
            if (live) channel(false, true); else if (player != null && player.hasNextMediaItem()) { learnCreditsIfEarly(); player.seekToNextMediaItem(); }
            showControls(true);
        });
        centerRow.addView(nextIcon, new LinearLayout.LayoutParams(dp(52), dp(52)));
        if (phone && !live) {
            // Netflix mobile : seulement -10 / lecture / +10 ; l'épisode suivant est dans la rangée du bas.
            prevIcon.setVisibility(View.GONE);
            nextIcon.setVisibility(View.GONE);
        } else if (!phone && !live) {
            // Télécommande, film ou série : au centre seulement lecture / pause ; l'épisode suivant est dans la liste des épisodes et sur la carte « Épisode suivant ».
            prevIcon.setVisibility(View.GONE);
            nextIcon.setVisibility(View.GONE);
        }
        if (!phone) centerRow.setVisibility(View.GONE);
        root.addView(centerRow, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));

        // Bas. Téléphone : barre rouge avec temps restant, puis boutons légendés (Netflix mobile).
        // Télévision : temps et boutons au-dessus, barre rouge en dessous.
        LinearLayout b = new LinearLayout(this);
        b.setOrientation(LinearLayout.VERTICAL);
        b.setBackground(fade(false));
        b.setPadding(dp(28), dp(48), dp(28), dp(phone ? 8 : 10));
        timeView = text(14, Color.WHITE, false);
        timeView.setGravity(Gravity.CENTER_VERTICAL);
        durView = text(1, Color.TRANSPARENT, false);
        durView.setVisibility(View.GONE);
        liveBadge = text(13, Color.WHITE, true);
        liveBadge.setSingleLine(true);
        liveBadge.setText(badgeText(false));
        liveBadge.setGravity(Gravity.CENTER_VERTICAL);
        // Retour au direct : l'étiquette devient un bouton dès qu'on est en retard sur le direct.
        liveBadge.setOnClickListener(v -> {
            if (behindLive()) goLive();
            showControls(true);
        });
        final boolean series = seriesMode;
        bar = new Bar(this);
        if (!phone) {
            bar.setFocusable(false); // les flèches avancent depuis lecture / pause, la barre n'est pas une étape de plus
            bar.setOnFocusChangeListener((v, f) -> {
                bar.big = f;
                bar.invalidate();
            });
        }
        if (phone) {
            bar.red = true;
            LinearLayout line = new LinearLayout(this);
            line.setOrientation(LinearLayout.HORIZONTAL);
            line.setGravity(Gravity.CENTER_VERTICAL);
            line.addView(bar, new LinearLayout.LayoutParams(0, dp(32), 1f));
            LinearLayout.LayoutParams tl = new LinearLayout.LayoutParams(-2, -2);
            tl.leftMargin = dp(14);
            line.addView(timeView, tl);
            // En direct il n'y a pas de barre : « EN DIRECT » prend place dans la rangée des boutons, à leur niveau.
            if (!live) b.addView(line, new LinearLayout.LayoutParams(-1, dp(36)));
            LinearLayout row = new LinearLayout(this);
            row.setOrientation(LinearLayout.HORIZONTAL);
            row.setGravity(Gravity.CENTER);
            if (live) row.addView(liveBadge, new LinearLayout.LayoutParams(0, dp(44), 1f));
            row.addView(tool(Icon.LOCK, "Verrouiller l'écran", () -> lock(true)), new LinearLayout.LayoutParams(0, dp(44), 1f));
            if (series || channels) row.addView(tool(Icon.LIST, channels ? "Chaînes" : "Épisodes", () -> openEpisodes()), new LinearLayout.LayoutParams(0, dp(44), 1f));
            row.addView(tool(Icon.CC, "Audio et sous-titres", () -> openLangs()), new LinearLayout.LayoutParams(0, dp(44), 1f));
            if (series) {
                row.addView(tool(Icon.NEXT, "Épisode suivant", () -> {
                    if (player != null && player.hasNextMediaItem()) player.seekToNextMediaItem();
                    showControls(true);
                }), new LinearLayout.LayoutParams(0, dp(44), 1f));
            }
            b.addView(row, new LinearLayout.LayoutParams(-1, dp(48)));
        } else {
            // Télévision : [lecture] [temps écoulé] [barre rouge] [temps restant], puis les boutons de langue et d'options.
            // Direct : la barre est le programme en cours, entre son heure de début et son heure de fin.
            b.setPadding(dp(40), dp(44), dp(40), dp(22));
            bar.red = true;
            bar.thin = 6;
            bar.thick = 9;
            bar.knob = 9;
            bar.knobBig = 12;
            b.setClipChildren(false);
            b.setClipToPadding(false);
            LinearLayout line = new LinearLayout(this);
            line.setOrientation(LinearLayout.HORIZONTAL);
            line.setGravity(Gravity.CENTER_VERTICAL);
            line.setClipChildren(false); // le bouton sélectionné grossit : sans cela son disque blanc serait rogné
            LinearLayout.LayoutParams plp = new LinearLayout.LayoutParams(dp(62), dp(62));
            plp.rightMargin = dp(14);
            line.addView(playIcon, plp);
            timeView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
            timeView.setMinWidth(dp(64));
            if (live) timeView.setTypeface(timeView.getTypeface(), android.graphics.Typeface.BOLD);
            line.addView(timeView, new LinearLayout.LayoutParams(-2, -2));
            line.addView(bar, new LinearLayout.LayoutParams(0, dp(40), 1f));
            durView.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
            durView.setTextColor(Color.WHITE);
            durView.setMinWidth(dp(64));
            durView.setGravity(Gravity.CENTER_VERTICAL | Gravity.END);
            durView.setVisibility(View.VISIBLE);
            line.addView(durView, new LinearLayout.LayoutParams(-2, -2));
            b.addView(line, new LinearLayout.LayoutParams(-1, dp(62)));
            pills = new LinearLayout(this);
            pills.setOrientation(LinearLayout.HORIZONTAL);
            pills.setGravity(Gravity.CENTER_VERTICAL);
            pills.setPadding(dp(76), dp(6), 0, 0);
            pills.setClipChildren(false);
            b.addView(pills, new LinearLayout.LayoutParams(-1, dp(52)));
            if (live) {
                // Première pastille, de largeur fixe : « En direct » (simple repère), ou « Revenir au direct » (bouton) quand on a du retard.
                liveBadge.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
                liveBadge.setGravity(Gravity.CENTER);
                liveBadge.setShadowLayer(0, 0, 0, 0);
                liveBadge.setBackground(focusable(0x66000000, 0xFFFFFFFF, dp(22)));
                liveBadge.setTag("pill");
                liveBadge.setFocusable(false);
                liveBadge.setOnFocusChangeListener((v, f) -> liveBadge.setTextColor(f ? 0xFF0B0C11 : Color.WHITE));
            }
        }
        bottom = b;
        root.addView(bottom, new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM));
        if (!live) {
            // Aperçu au-dessus de la barre pendant le déplacement : image du film à la position visée (si le serveur le permet) et heure.
            previewBox = new LinearLayout(this);
            previewBox.setOrientation(LinearLayout.VERTICAL);
            previewBox.setGravity(Gravity.CENTER_HORIZONTAL);
            previewImg = new ImageView(this);
            previewImg.setScaleType(ImageView.ScaleType.CENTER_CROP);
            GradientDrawable pib = new GradientDrawable();
            pib.setColor(0xFF15171E);
            pib.setCornerRadius(dp(10));
            pib.setStroke(dp(2), Color.WHITE);
            previewImg.setBackground(pib);
            previewImg.setClipToOutline(true);
            previewBox.addView(previewImg, new LinearLayout.LayoutParams(dp(216), dp(122)));
            previewTime = text(15, Color.WHITE, true);
            previewTime.setGravity(Gravity.CENTER);
            previewTime.setPadding(dp(12), dp(4), dp(12), dp(4));
            GradientDrawable ptb = new GradientDrawable();
            ptb.setColor(0xCC000000);
            ptb.setCornerRadius(dp(14));
            previewTime.setBackground(ptb);
            LinearLayout.LayoutParams ptp = new LinearLayout.LayoutParams(-2, -2);
            ptp.topMargin = dp(6);
            previewBox.addView(previewTime, ptp);
            previewBox.setVisibility(View.GONE);
            FrameLayout.LayoutParams pbp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.START);
            pbp.bottomMargin = dp(tvVod ? 150 : 124);
            root.addView(previewBox, pbp);
        }

        if (phone) {
            // Curseur de luminosité à gauche, au-dessus de la rangée du bas
            lum = new Slider(this);
            lum.frac = currentBrightness();
            FrameLayout.LayoutParams lmp = new FrameLayout.LayoutParams(dp(44), dp(124), Gravity.START | Gravity.TOP);
            lmp.leftMargin = dp(26);
            lmp.topMargin = dp(72);
            root.addView(lum, lmp);
        }

        // Bulle ±10 s sur le côté, comme sur YouTube
        seekBubble = text(18, Color.WHITE, true);
        seekBubble.setGravity(Gravity.CENTER);
        GradientDrawable bub = new GradientDrawable();
        bub.setShape(GradientDrawable.OVAL);
        bub.setColor(0x66000000);
        seekBubble.setBackground(bub);
        seekBubble.setVisibility(View.GONE);
        root.addView(seekBubble, new FrameLayout.LayoutParams(dp(96), dp(96), Gravity.CENTER_VERTICAL | Gravity.START));

        // Retour visuel des gestes
        hud = text(22, Color.WHITE, true);
        hud.setGravity(Gravity.CENTER);
        hud.setPadding(dp(22), dp(12), dp(22), dp(12));
        GradientDrawable pill = new GradientDrawable();
        pill.setCornerRadius(dp(24));
        pill.setColor(0xAA000000);
        hud.setBackground(pill);
        hud.setVisibility(View.GONE);
        FrameLayout.LayoutParams hp = new FrameLayout.LayoutParams(-2, -2, Gravity.TOP | Gravity.CENTER_HORIZONTAL);
        hp.topMargin = dp(56);
        root.addView(hud, hp);

        // « Épisode suivant » : deux pastilles discrètes en bas à droite (comme Netflix). « Voir le générique » refuse l'enchaînement automatique ;
        // « Épisode suivant » se remplit jusqu'à la vraie fin de l'épisode (le début exact du générique n'est pas connu).
        nextCard = new LinearLayout(this);
        nextCard.setOrientation(LinearLayout.HORIZONTAL);
        nextCard.setGravity(Gravity.CENTER_VERTICAL);
        nextTitle = text(16, Color.WHITE, true); // non affichés : le titre et le compte à rebours ne sont plus montrés
        nextCount = text(13, RED, true);
        TextView ignore = nextIgnore = text(15, Color.WHITE, true);
        ignore.setText("Voir le générique");
        ignore.setGravity(Gravity.CENTER);
        ignore.setPadding(dp(18), dp(11), dp(18), dp(11));
        GradientDrawable igb = new GradientDrawable();
        igb.setColor(0xE02B2B2B);
        igb.setCornerRadius(dp(40));
        ignore.setBackground(igb);
        TvMode.focus(ignore);
        ignore.setClickable(true);
        ignore.setOnFocusChangeListener((v, f) -> igb.setColor(f ? 0xF04A4A4A : 0xE02B2B2B));
        ignore.setOnClickListener(v -> dismissNext());
        LinearLayout.LayoutParams igp = new LinearLayout.LayoutParams(-2, -2);
        igp.rightMargin = dp(12);
        nextCard.addView(ignore, igp);
        TextView go = nextGo = text(15, Color.BLACK, true);
        go.setSingleLine(true);
        ignore.setSingleLine(true);
        go.setText("▶  Épisode suivant");
        go.setGravity(Gravity.CENTER);
        go.setPadding(dp(20), dp(11), dp(20), dp(11));
        GradientDrawable gob = new GradientDrawable();
        gob.setColor(0xFFB8B8B8);
        gob.setCornerRadius(dp(40));
        GradientDrawable gof = new GradientDrawable();
        gof.setColor(Color.WHITE);
        gof.setCornerRadius(dp(40));
        nextFill = new android.graphics.drawable.ClipDrawable(gof, Gravity.START, android.graphics.drawable.ClipDrawable.HORIZONTAL);
        GradientDrawable ring = new GradientDrawable();
        ring.setColor(Color.TRANSPARENT);
        ring.setCornerRadius(dp(40));
        ring.setStroke(dp(3), tvVod ? 0xFF000000 : Color.TRANSPARENT); // télécommande : OK valide, l'anneau le montre
        go.setBackground(new android.graphics.drawable.LayerDrawable(new android.graphics.drawable.Drawable[] { gob, nextFill, ring }));
        TvMode.focus(go);
        go.setClickable(true);
        go.setOnFocusChangeListener((v, f) -> ring.setStroke(dp(3), f || tvVod ? 0xFF000000 : Color.TRANSPARENT));
        go.setOnClickListener(v -> playNextNow());
        nextCard.addView(go, new LinearLayout.LayoutParams(-2, -2));
        nextCard.setVisibility(View.GONE);
        FrameLayout.LayoutParams ncp = new FrameLayout.LayoutParams(-2, -2, Gravity.END | Gravity.BOTTOM);
        ncp.rightMargin = dp(28);
        ncp.bottomMargin = dp(28);
        root.addView(nextCard, ncp);

        introBtn = text(15, Color.WHITE, true);
        introBtn.setText(tvVod ? "Passer l’intro  ·  OK" : "Passer l’intro");
        introBtn.setPadding(dp(20), dp(11), dp(20), dp(11));
        GradientDrawable inb = new GradientDrawable();
        inb.setColor(0xB3080A0F);
        inb.setCornerRadius(dp(40));
        inb.setStroke(dp(2), 0xDDFFFFFF);
        introBtn.setBackground(inb);
        introBtn.setOnClickListener(v -> skipIntro());
        introBtn.setFocusable(false); // télécommande : OK, ou la pastille de la rangée du bas
        introBtn.setVisibility(View.GONE);
        FrameLayout.LayoutParams inp = new FrameLayout.LayoutParams(-2, -2, Gravity.END | Gravity.BOTTOM);
        inp.rightMargin = dp(tvVod ? 40 : 28);
        inp.bottomMargin = dp(tvVod ? 40 : 112);
        root.addView(introBtn, inp);

        if (live) {
            timeView.setVisibility(View.GONE);
            if (!phone) durView.setVisibility(View.GONE);
        } else {
            liveBadge.setVisibility(View.GONE);
        }

        panel = new ScrollView(this);
        panel.setBackgroundColor(0xF0101018);
        panel.setVisibility(View.GONE);
        panelList = new LinearLayout(this);
        panelList.setOrientation(LinearLayout.VERTICAL);
        panelList.setPadding(dp(8), dp(20), dp(8), dp(20));
        panel.addView(panelList, new FrameLayout.LayoutParams(-1, -2));
        root.addView(panel, new FrameLayout.LayoutParams(dp(340), -1, Gravity.END));

        unlockBtn = new LinearLayout(this);
        unlockBtn.setOrientation(LinearLayout.HORIZONTAL);
        unlockBtn.setGravity(Gravity.CENTER);
        GradientDrawable ub = new GradientDrawable();
        ub.setCornerRadius(dp(24));
        ub.setColor(0xCC000000);
        ub.setStroke(dp(1), 0x66FFFFFF);
        unlockBtn.setBackground(ub);
        unlockBtn.setPadding(dp(18), dp(10), dp(22), dp(10));
        Icon ulock = new Icon(this, Icon.LOCK);
        ulock.setClickable(false);
        ulock.setFocusable(false);
        unlockBtn.addView(ulock, new LinearLayout.LayoutParams(dp(24), dp(24)));
        TextView ult = text(14, Color.WHITE, true);
        ult.setText("Déverrouiller");
        LinearLayout.LayoutParams ulp = new LinearLayout.LayoutParams(-2, -2);
        ulp.leftMargin = dp(8);
        unlockBtn.addView(ult, ulp);
        unlockBtn.setClickable(true);
        unlockBtn.setOnClickListener(v -> lock(false));
        unlockBtn.setVisibility(View.GONE);
        FrameLayout.LayoutParams ubp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        ubp.bottomMargin = dp(40);
        root.addView(unlockBtn, ubp);

        // Boîte « Audio | Sous-titres » (Netflix mobile) : deux colonnes, Annuler / Appliquer
        langDlg = new FrameLayout(this);
        langDlg.setBackgroundColor(0xEE0B0B10);
        langDlg.setClickable(true);
        langDlg.setVisibility(View.GONE);
        LinearLayout cols = new LinearLayout(this);
        cols.setOrientation(LinearLayout.HORIZONTAL);
        cols.setPadding(dp(40), dp(20), dp(40), dp(80));
        langAudio = langColumn(cols, "Audio");
        langSubs = langColumn(cols, "Sous-titres");
        langDlg.addView(cols, new FrameLayout.LayoutParams(-1, -1));
        LinearLayout btns = new LinearLayout(this);
        btns.setOrientation(LinearLayout.HORIZONTAL);
        TextView cancel = langButton("Annuler", false);
        cancel.setOnClickListener(v -> closeLangs());
        TextView apply = langButton("Appliquer", true);
        apply.setOnClickListener(v -> applyLangs());
        LinearLayout.LayoutParams cbp = new LinearLayout.LayoutParams(-2, -2);
        cbp.rightMargin = dp(12);
        btns.addView(cancel, cbp);
        btns.addView(apply, new LinearLayout.LayoutParams(-2, -2));
        FrameLayout.LayoutParams bp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.END);
        bp.rightMargin = dp(40);
        bp.bottomMargin = dp(20);
        langDlg.addView(btns, bp);
        root.addView(langDlg, new FrameLayout.LayoutParams(-1, -1));

        taps = new GestureDetector(this, new GestureDetector.SimpleOnGestureListener() {
            @Override
            public boolean onDown(MotionEvent e) {
                return true;
            }

            @Override
            public boolean onSingleTapConfirmed(MotionEvent e) {
                showControls(!controls);
                return true;
            }

            @Override
            public boolean onDoubleTap(MotionEvent e) {
                if (player == null) return true;
                float x = e.getX() / Math.max(1, root.getWidth());
                if ((live && liveLag() < 0) || (x > 0.33f && x < 0.67f)) {
                    toggle();
                } else {
                    skip(x < 0.5f ? -10000 : 10000);
                }
                return true;
            }

            @Override
            public void onLongPress(MotionEvent e) {
                if (player == null || live || mode != 0 || scaling) return;
                fast = true;
                player.setPlaybackParameters(new PlaybackParameters(2f));
                say("▶▶  Vitesse ×2");
            }

            @Override
            public boolean onScroll(MotionEvent e1, MotionEvent e2, float dx, float dy) {
                if (player == null || e1 == null || scaling || fast) return false;
                float w = Math.max(1, root.getWidth());
                float h = Math.max(1, root.getHeight());
                float tx = e2.getX() - e1.getX();
                float ty = e2.getY() - e1.getY();
                if (mode == 0) {
                    if (Math.abs(tx) < dp(14) && Math.abs(ty) < dp(14)) return true;
                    if (Math.abs(tx) > Math.abs(ty)) {
                        if (live) return true;
                        mode = 1;
                        seekFrom = player.getCurrentPosition();
                        scrubLiveStart();
                    } else if (e1.getX() > w / 2) {
                        mode = 2;
                        startVolume = audio.getStreamVolume(AudioManager.STREAM_MUSIC) / (float) audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
                    } else {
                        mode = 3;
                        float cur = getWindow().getAttributes().screenBrightness;
                        startBright = cur < 0 ? 0.5f : cur;
                    }
                }
                if (mode == 1) {
                    long dur = player.getDuration();
                    long span = dur == C.TIME_UNSET ? 120000 : Math.min(dur, 240000);
                    seekTo = seekFrom + (long) (tx / w * span);
                    if (dur != C.TIME_UNSET) seekTo = Math.max(0, Math.min(dur, seekTo));
                    seekTo = Math.max(0, seekTo);
                    long delta = (seekTo - seekFrom) / 1000;
                    say((delta >= 0 ? "+" : "−") + Math.abs(delta) + " s   ·   " + clock(seekTo));
                    scrubLiveTo(seekTo);
                } else if (mode == 2) {
                    float v = Math.max(0, Math.min(1, startVolume - ty / (h * 0.8f)));
                    int max = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
                    audio.setStreamVolume(AudioManager.STREAM_MUSIC, Math.round(v * max), 0);
                    say("Volume   " + Math.round(v * 100) + " %");
                } else if (mode == 3) {
                    float v = Math.max(0.02f, Math.min(1, startBright - ty / (h * 0.8f)));
                    WindowManager.LayoutParams lp = getWindow().getAttributes();
                    lp.screenBrightness = v;
                    getWindow().setAttributes(lp);
                    if (lum != null) {
                        lum.frac = v;
                        lum.invalidate();
                    }
                    say("Luminosité   " + Math.round(v * 100) + " %");
                }
                return true;
            }
        });
        pinch = new ScaleGestureDetector(this, new ScaleGestureDetector.SimpleOnScaleGestureListener() {
            @Override
            public boolean onScaleBegin(ScaleGestureDetector d) {
                scaling = true;
                return true;
            }

            @Override
            public void onScaleEnd(ScaleGestureDetector d) {
                float s = d.getScaleFactor();
                if (s > 1.08f && !zoomed) zoom(true);
                else if (s < 0.92f && zoomed) zoom(false);
            }
        });
        root.setOnTouchListener((v, e) -> {
            int action = e.getActionMasked();
            if (locked) {
                // Écran verrouillé : un appui n'affiche que le bouton « Déverrouiller »
                if (action == MotionEvent.ACTION_UP) showUnlock();
                return true;
            }
            // Panneau ouvert : un appui à côté le ferme, et rien d'autre (le reste du geste, déplacement et relâchement, est ignoré).
            if (action == MotionEvent.ACTION_DOWN && panel.getVisibility() == View.VISIBLE) {
                closePanel();
                panelTap = true;
                return true;
            }
            if (panelTap) {
                if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) panelTap = false;
                return true;
            }
            if (action == MotionEvent.ACTION_DOWN) {
                scaling = false;
                mode = 0;
                if (phone && controls && lum != null && overView(lum, e, dp(12))) {
                    mode = 5;
                } else if (controls && !live && overBar(e) && player != null && player.getDuration() != C.TIME_UNSET) {
                    mode = 4;
                    bar.big = true;
                    scrubLiveStart();
                    frameShown = -1;
                    frameFrom = player.getCurrentPosition();
                    if (previewImg != null) previewImg.setVisibility(View.GONE);
                }
            }
            if (mode == 5) {
                int[] where = new int[2];
                lum.getLocationOnScreen(where);
                setBrightness(lum.fracAt(e.getRawY() - where[1]));
                handler.removeCallbacks(autoHide);
                if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                    mode = 0;
                    showControls(true);
                }
                return true;
            }
            if (mode == 4) {
                float f = barFrac(e);
                seekTo = (long) (f * player.getDuration());
                bar.frac = f;
                bar.invalidate();
                timeView.setText(timeText(seekTo, player.getDuration()));
                // Aperçus actifs : la vignette suit le doigt et la vidéo attend le relâchement. Sinon la vidéo suit elle-même.
                scrubPos = seekTo;
                if (phone && previewBox != null) {
                    requestFrame();
                    if (!framesOff) placePreview();
                    if (framesOff) scrubLiveTo(seekTo);
                } else scrubLiveTo(seekTo);
                if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                    if (phone) hidePreview();
                    scrubLiveEnd(action == MotionEvent.ACTION_UP, seekTo);
                    mode = 0;
                    bar.big = false;
                    showControls(true);
                }
                return true;
            }
            pinch.onTouchEvent(e);
            taps.onTouchEvent(e);
            if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                if (mode == 1 && player != null) scrubLiveEnd(action == MotionEvent.ACTION_UP, seekTo);
                if (fast && player != null) player.setPlaybackParameters(PlaybackParameters.DEFAULT);
                fast = false;
                mode = 0;
                handler.removeCallbacks(hudHide);
                handler.postDelayed(hudHide, 500);
            }
            return true;
        });
        setContentView(root);
        // Télécommande : la sélection démarre sur lecture / pause (et non sur le bouton retour, premier de la liste).
        if (!phone && playIcon != null) playIcon.requestFocus();
    }

    private LinearLayout.LayoutParams topIconParams() {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(56), dp(56));
        lp.rightMargin = dp(10);
        return lp;
    }

    /** Sélection d'une icône du haut : son nom s'affiche dessous (« OPTIONS » quand aucune n'est sélectionnée). */
    private void labelOnFocus(View v, String name) {
        v.setOnFocusChangeListener((x, f) -> {
            if (topLabel != null) topLabel.setText(f ? name.toUpperCase(Locale.FRENCH) : "OPTIONS");
        });
    }

    private boolean isCtl(View v) {
        return v instanceof Icon || v == bar || (v != null && "pill".equals(v.getTag()));
    }

    private TextView pill(String label, boolean on, Runnable action) {
        TextView p = text(15, Color.WHITE, on);
        p.setText((on ? "✓  " : "") + label);
        p.setSingleLine(true);
        p.setShadowLayer(0, 0, 0, 0);
        p.setPadding(dp(16), dp(9), dp(16), dp(9));
        p.setBackground(focusable(on ? 0x99000000 : 0x66000000, 0xFFFFFFFF, dp(22)));
        p.setTag("pill");
        TvMode.focus(p);
        p.setClickable(true);
        p.setOnClickListener(v -> {
            action.run();
            showControls(true);
        });
        p.setOnFocusChangeListener((v, f) -> p.setTextColor(f ? 0xFF0B0C11 : Color.WHITE));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
        lp.rightMargin = dp(8);
        pills.addView(p, lp);
        return p;
    }

    /** Bouton rond (icône seule) à droite de la rangée du bas : épisodes, remplir l'écran, réglages. */
    private View pillIcon(int kind, Runnable action) {
        Icon ic = new Icon(this, kind);
        ic.setOnClickListener(v -> {
            action.run();
            showControls(true);
        });
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(dp(40), dp(40));
        lp.leftMargin = dp(10);
        lp.rightMargin = dp(6);
        pills.addView(ic, lp);
        return ic;
    }

    /** Choix rapide façon Netflix : une langue d'audio, avec ou sans sous-titres français. */
    private void applyQuick(Tracks.Group ag, int ai, Tracks.Group sg, int si) {
        String lang = ag.getTrackFormat(ai).language;
        boolean fr = lang != null && lang.startsWith("fr");
        TrackSelectionParameters.Builder b = player.getTrackSelectionParameters().buildUpon()
                .setTrackTypeDisabled(C.TRACK_TYPE_AUDIO, false)
                .setOverrideForType(new TrackSelectionOverride(ag.getMediaTrackGroup(), ai));
        if (sg != null) b.setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false).setOverrideForType(new TrackSelectionOverride(sg.getMediaTrackGroup(), si));
        else b.setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true);
        modeChosen = fr ? "vf" : (sg != null ? "vostfr" : "vo");
        player.setTrackSelectionParameters(b.build());
    }

    /** Rangée de boutons sous la barre (télévision) : direct et chaînes, langues disponibles, « Autres… », épisodes, image, réglages. */
    private void buildPills() {
        if (phone || pills == null || player == null) return;
        Tracks tracks = player.getCurrentTracks();
        boolean subsOn = subtitlesOn();
        Tracks.Group frG = null;
        int frI = -1, textCount = 0;
        for (Tracks.Group g : tracks.getGroups()) {
            if (g.getType() != C.TRACK_TYPE_TEXT) continue;
            for (int i = 0; i < g.length; i++) {
                textCount++;
                Format tf = g.getTrackFormat(i);
                boolean fr = tf.language != null && tf.language.startsWith("fr");
                if (fr && frG == null && (tf.selectionFlags & C.SELECTION_FLAG_FORCED) == 0 && (tf.label == null || !tf.label.toLowerCase(Locale.ROOT).contains("forc"))) { frG = g; frI = i; }
            }
        }
        // Une entrée par langue d'audio (la piste sélectionnée si la langue en a plusieurs), le français en premier.
        java.util.LinkedHashMap<String, Object[]> langs = new java.util.LinkedHashMap<>();
        int audioCount = 0;
        for (Tracks.Group g : tracks.getGroups()) {
            if (g.getType() != C.TRACK_TYPE_AUDIO) continue;
            for (int i = 0; i < g.length; i++) {
                if (!g.isTrackSupported(i)) continue;
                audioCount++;
                Format f = g.getTrackFormat(i);
                String key = f.language == null || "und".equals(f.language) ? "#" + audioCount : f.language.split("-")[0];
                Object[] cur = langs.get(key);
                boolean sel = g.isTrackSelected(i);
                if (cur == null || (sel && !(Boolean) cur[3])) langs.put(key, new Object[] {g, i, language(f, audioCount), sel, f.language});
            }
        }
        java.util.List<Object[]> order = new java.util.ArrayList<>();
        for (java.util.Map.Entry<String, Object[]> e : langs.entrySet()) if (e.getKey().equals("fr") || e.getKey().equals("fra") || e.getKey().equals("fre")) order.add(e.getValue());
        for (java.util.Map.Entry<String, Object[]> e : langs.entrySet()) if (!(e.getKey().equals("fr") || e.getKey().equals("fra") || e.getKey().equals("fre"))) order.add(e.getValue());
        final java.util.List<Object[]> opts = new java.util.ArrayList<>(); // {libellé, groupe audio, piste audio, groupe sous-titres, piste sous-titres, actif}
        boolean foreign = !origLang.isEmpty() && !"fr".equals(origLang);
        for (Object[] a : order) {
            String lang = (String) a[4];
            boolean fr = lang != null && lang.startsWith("fr");
            String name = (String) a[2];
            if (fr && foreign) name += " (VF)";
            else if (!fr && foreign && lang != null && lang.toLowerCase(Locale.ROOT).startsWith(origLang.toLowerCase(Locale.ROOT))) name += " (VO)";
            boolean sel = (Boolean) a[3];
            opts.add(new Object[] {name, a[0], a[1], null, -1, sel && !subsOn});
            if (!fr && frG != null) opts.add(new Object[] {name + " + sous-titres", a[0], a[1], frG, frI, sel && subsOn});
        }
        boolean showAv = audioCount > 1 || textCount > 0;
        int modeNow = resizeMode();
        StringBuilder sig = new StringBuilder();
        final boolean intro = introDue();
        final int cap = live ? 2 : (seriesMode ? 3 : 4) - (intro ? 1 : 0); // la rangée doit tenir en largeur
        if (showAv && opts.size() > 1) for (int i = 0; i < Math.min(cap, opts.size()); i++) sig.append(opts.get(i)[0]).append(opts.get(i)[5]).append('|');
        sig.append(showAv).append(seriesMode).append(modeNow).append(intro).append(exLabel);
        if (sig.toString().equals(pillSig)) return;
        pillSig = sig.toString();
        View fv = pills.findFocus();
        int keep = fv == null ? -1 : pills.indexOfChild(fv);
        pills.removeAllViews();
        otherPill = null;
        View firstPill = null;
        if (live) {
            LinearLayout.LayoutParams bp = new LinearLayout.LayoutParams(dp(172), dp(40));
            bp.rightMargin = dp(8);
            pills.addView(liveBadge, bp);
            if (liveList) firstPill = pill("Chaînes", false, () -> openEpisodes());
        }
        if (intro) firstPill = pill(exLabel != null ? exLabel : "Passer l’intro", false, this::skipIntro);
        if (showAv) {
            if (opts.size() > 1) {
                for (int i = 0; i < Math.min(cap, opts.size()); i++) {
                    final Object[] o = opts.get(i);
                    TextView pv = pill((String) o[0], (Boolean) o[5], () -> applyQuick((Tracks.Group) o[1], (Integer) o[2], (Tracks.Group) o[3], (Integer) o[4]));
                    if (firstPill == null) firstPill = pv;
                }
            }
            TextView other = pill(live && opts.size() < 2 ? "Audio et sous-titres" : "Autres…", false, () -> openPanel(true));
            otherPill = other;
            if (firstPill == null) firstPill = other;
        }
        View gap = new View(this);
        pills.addView(gap, new LinearLayout.LayoutParams(0, 1, 1f));
        if (seriesMode) {
            View ep = pillIcon(Icon.LIST, () -> openEpisodes());
            if (firstPill == null) firstPill = ep;
        }
        View fit = pillIcon(Icon.ASPECT, () -> zoom(!zoomed));
        if (firstPill == null) firstPill = fit;
        pillIcon(Icon.GEAR, () -> openPanel(false));
        tvTool = firstPill;
        if (keep >= 0) {
            View k = pills.getChildAt(Math.min(keep, pills.getChildCount() - 1));
            if (k != null && k.isFocusable()) k.requestFocus();
        }
    }

    private StateListDrawable focusable(int normal, int focused, int radius) {
        GradientDrawable n = new GradientDrawable();
        n.setColor(normal);
        n.setCornerRadius(radius);
        GradientDrawable f = new GradientDrawable();
        f.setColor(focused);
        f.setCornerRadius(radius);
        f.setStroke(dp(2), Color.WHITE);
        StateListDrawable d = new StateListDrawable();
        d.addState(new int[] {android.R.attr.state_focused}, f);
        d.addState(new int[] {}, n);
        return d;
    }

    /** Disposition du panneau : colonnes centrées sur fond sombre (film / série sur télévision) ou liste à droite. */
    private void layoutPanel(boolean cols) {
        panelCols = cols;
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
        lp.width = cols ? -1 : dp(340);
        panel.setLayoutParams(lp);
        panel.setFillViewport(cols);
        panel.setBackgroundColor(cols ? 0xF0000000 : 0xF0101018);
        panelList.setOrientation(cols ? LinearLayout.HORIZONTAL : LinearLayout.VERTICAL);
        panelList.setPadding(cols ? dp(48) : dp(8), cols ? dp(56) : dp(20), cols ? dp(48) : dp(8), dp(20));
        panelList.removeAllViews();
        panelRows.clear();
        panelSel = null;
        seasonHead = null;
        panel.setOnScrollChangeListener((View.OnScrollChangeListener) null);
        target = panelList;
    }

    private void header(String label) {
        if (panelCols) {
            // Une colonne par rubrique, titre en gras (comme « Audio » / « Sous-titres » sur Netflix)
            LinearLayout col = new LinearLayout(this);
            col.setOrientation(LinearLayout.VERTICAL);
            LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(0, -2, 1f);
            cp.leftMargin = dp(10);
            cp.rightMargin = dp(10);
            panelList.addView(col, cp);
            target = col;
            TextView h = text(22, Color.WHITE, true);
            h.setShadowLayer(0, 0, 0, 0);
            h.setText(label);
            h.setPadding(dp(14), 0, dp(14), dp(14));
            col.addView(h);
            return;
        }
        TextView h = text(12, 0xAAFFFFFF, true);
        h.setText(label.toUpperCase(Locale.FRENCH));
        h.setPadding(dp(14), dp(16), dp(14), dp(6));
        panelList.addView(h);
    }

    private TextView row(String label, boolean selected, Runnable action) {
        TextView r = text(panelCols ? 18 : 16, Color.WHITE, selected);
        r.setShadowLayer(0, 0, 0, 0);
        if (panelCols) {
            // Style Netflix : texte clair, coche blanche, ligne sélectionnée = bloc blanc plein à texte sombre
            r.setText((selected ? "✓  " : "      ") + label);
            r.setTextColor(new android.content.res.ColorStateList(
                    new int[][] {{android.R.attr.state_focused}, {}},
                    new int[] {0xFF0B0C11, selected ? Color.WHITE : 0xFFB8B8C0}));
            r.setPadding(dp(14), dp(11), dp(14), dp(11));
            r.setBackground(focusable(0x00000000, 0xFFFFFFFF, dp(6)));
        } else {
            r.setTextColor(Color.WHITE);
            r.setText((selected ? "✓  " : "     ") + label);
            r.setPadding(dp(14), dp(12), dp(14), dp(12));
            r.setBackground(focusable(0x00000000, 0x33FFFFFF, dp(10)));
        }
        TvMode.focus(r);
        r.setClickable(true);
        r.setOnClickListener(v -> action.run());
        target.addView(r);
        panelRows.add(r);
        if (selected && panelSel == null) panelSel = r;
        return r;
    }

    private static String language(Format f, int n) {
        String lang = f.language;
        if (lang != null && !"und".equals(lang)) {
            String name = Locale.forLanguageTag(lang).getDisplayLanguage(Locale.FRENCH);
            if (name != null && !name.isEmpty() && !name.equalsIgnoreCase(lang)) return Character.toUpperCase(name.charAt(0)) + name.substring(1);
            return lang.toUpperCase(Locale.ROOT);
        }
        return f.label != null ? f.label : "Piste " + n;
    }

    private static String detail(Format f) {
        String mime = f.sampleMimeType == null ? "" : f.sampleMimeType;
        String codec = mime.contains("eac3") ? "E-AC3" : mime.contains("ac3") ? "AC3" : mime.contains("dts") ? "DTS" : mime.contains("mp4a") || mime.contains("aac") ? "AAC" : mime.contains("opus") ? "Opus" : mime.contains("mpeg") ? "MP3" : "";
        String ch = f.channelCount > 6 ? "7.1" : f.channelCount > 2 ? "5.1" : f.channelCount == 2 ? "stéréo" : f.channelCount == 1 ? "mono" : "";
        String out = (codec + " " + ch).trim();
        return out.isEmpty() ? "" : "  ·  " + out;
    }

    /** Langue de l'audio et des sous-titres : selon le réglage (auto : VO sous-titrée en français si le film est étranger). */
    private void applyLanguagePrefs() {
        boolean foreign = !origLang.isEmpty() && !"fr".equals(origLang);
        String mode = audioMode;
        if (!"vf".equals(mode) && !"vo".equals(mode) && !"vostfr".equals(mode)) mode = foreign ? "vostfr" : "vf";
        TrackSelectionParameters.Builder b = player.getTrackSelectionParameters().buildUpon();
        if ("vf".equals(mode) || origLang.isEmpty()) b.setPreferredAudioLanguages("fr", "fra", "fre");
        else b.setPreferredAudioLanguages(origLang);
        if ("vostfr".equals(mode)) {
            b.setPreferredTextLanguages("fr", "fra", "fre").setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false);
        } else {
            b.setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true);
        }
        player.setTrackSelectionParameters(b.build());
    }

    private boolean audioIsFrench() {
        for (Tracks.Group g : player.getCurrentTracks().getGroups()) {
            if (g.getType() != C.TRACK_TYPE_AUDIO) continue;
            for (int i = 0; i < g.length; i++) {
                String l = g.getTrackFormat(i).language;
                if (g.isTrackSelected(i)) return l != null && l.startsWith("fr");
            }
        }
        return true;
    }

    // ---- Sous-titres choisis automatiquement : meilleure piste, puis essai de la suivante si la piste reste muette ----
    private boolean subRanked;

    /** Note d'une piste : texte (lisible partout) avant image, ni forcés ni pour malentendants, pas de commentaire. */
    private static int subScore(Format f) {
        String mime = f.sampleMimeType == null ? "" : f.sampleMimeType;
        String label = f.label == null ? "" : f.label.toLowerCase(Locale.ROOT);
        int sc = 0;
        if (!(mime.contains("pgs") || mime.contains("vobsub") || mime.contains("dvb") || mime.contains("dvd"))) sc += 8;
        if ((f.selectionFlags & C.SELECTION_FLAG_FORCED) == 0 && !label.contains("forc")) sc += 4;
        if ((f.roleFlags & (C.ROLE_FLAG_CAPTION | C.ROLE_FLAG_DESCRIBES_MUSIC_AND_SOUND)) == 0 && !label.contains("sdh") && !label.contains("malentend")) sc += 2;
        if ((f.roleFlags & C.ROLE_FLAG_COMMENTARY) == 0 && !label.contains("comment")) sc += 1;
        return sc;
    }

    /** Précision sur une piste de sous-titres, pour le sélecteur : forcés, malentendants, commentaire, image. */
    private static String subExtra(Format f) {
        String mime = f.sampleMimeType == null ? "" : f.sampleMimeType;
        String label = f.label == null ? "" : f.label.toLowerCase(Locale.ROOT);
        StringBuilder x = new StringBuilder();
        if ((f.selectionFlags & C.SELECTION_FLAG_FORCED) != 0 || label.contains("forc")) x.append("  ·  forcés (dialogues étrangers seulement)");
        else if ((f.roleFlags & (C.ROLE_FLAG_CAPTION | C.ROLE_FLAG_DESCRIBES_MUSIC_AND_SOUND)) != 0 || label.contains("sdh") || label.contains("malentend")) x.append("  ·  pour sourds et malentendants");
        else if ((f.roleFlags & C.ROLE_FLAG_COMMENTARY) != 0 || label.contains("comment")) x.append("  ·  commentaire");
        if (mime.contains("pgs") || mime.contains("vobsub") || mime.contains("dvb") || mime.contains("dvd")) x.append("  ·  image");
        return x.toString();
    }

    private static boolean langIs(Format f, String two) { return f.language != null && f.language.toLowerCase(Locale.ROOT).startsWith(two); }

    /** Meilleure piste de texte non essayée de la langue ; si minScore >= 0, pas plus mauvaise que ce score. */
    private Object[] bestSub(String two, int minScore) {
        Object[] best = null; int bs = -1;
        for (Tracks.Group g : player.getCurrentTracks().getGroups()) {
            if (g.getType() != C.TRACK_TYPE_TEXT) continue;
            for (int i = 0; i < g.length; i++) {
                Format f = g.getTrackFormat(i);
                if (!g.isTrackSupported(i) || !langIs(f, two)) continue;
                int sc = subScore(f);
                if (sc >= minScore && sc > bs) { bs = sc; best = new Object[] {g, i}; }
            }
        }
        return best;
    }

    private void selectSub(Object[] t) {
        Tracks.Group g = (Tracks.Group) t[0];
        int i = (Integer) t[1];
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false)
                .setOverrideForType(new TrackSelectionOverride(g.getMediaTrackGroup(), i)).build());
    }

    /** À l'ouverture : si les sous-titres sont activés d'office, on prend la meilleure piste française (sinon anglaise). */
    private void rankSubtitles() {
        if (player == null || subRanked || live) return;
        boolean any = false;
        for (Tracks.Group g : player.getCurrentTracks().getGroups()) if (g.getType() == C.TRACK_TYPE_TEXT) any = true;
        if (!any) return;
        subRanked = true;
        if (!subtitlesOn()) return;
        Object[] t = bestSub("fr", -1);
        if (t == null) t = bestSub("en", -1);
        if (t != null) {
            Tracks.Group g = (Tracks.Group) t[0];
            if (!g.isTrackSelected((Integer) t[1])) selectSub(t);
        }
    }

    private boolean subtitlesOn() {
        if (player.getTrackSelectionParameters().disabledTrackTypes.contains(C.TRACK_TYPE_TEXT)) return false;
        for (Tracks.Group g : player.getCurrentTracks().getGroups()) if (g.getType() == C.TRACK_TYPE_TEXT && g.isSelected()) return true;
        return false;
    }

    private void choose(int type, Tracks.Group g, int track) {
        // Le choix devient la préférence : langue française → VF ; autre langue → VO (avec ou sans sous-titres).
        String lang = g.getTrackFormat(track).language;
        boolean fr = lang != null && lang.startsWith("fr");
        if (type == C.TRACK_TYPE_AUDIO) modeChosen = fr ? "vf" : (subtitlesOn() ? "vostfr" : "vo");
        else if (!audioIsFrench()) modeChosen = "vostfr";
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                .setTrackTypeDisabled(type, false)
                .setOverrideForType(new TrackSelectionOverride(g.getMediaTrackGroup(), track)).build());
    }

    private void buildPanel() {
        if (player == null) return;
        if (episodesView) {
            buildEpisodes();
            return;
        }
        View fv = panel.findFocus();
        int keep = fv == null ? -1 : panelRows.indexOf(fv);
        layoutPanel(false); // barre latérale à droite, comme sur téléphone
        Tracks tracks = player.getCurrentTracks();
        TrackSelectionParameters params = player.getTrackSelectionParameters();
        TextView first = null;

        if (!panelAv && !live && !tvVod && player.getMediaItemCount() > 1) {
            header("Série");
            first = row("Épisodes  ›", false, () -> {
                episodesView = true;
                viewSeason = null;
                seasonsView = false;
                buildPanel();
                panel.scrollTo(0, 0);
            });
        }
        if (!panelAv) {
            final int at = player.getCurrentMediaItemIndex();
            JSONObject vo = variantsAt(at);
            if (vo != null) {
                JSONArray list = vo.optJSONArray("list");
                if (list != null && list.length() > 1) {
                    header(live ? "Qualité de la chaîne" : "Version du film");
                    for (int j = 0; j < list.length(); j++) {
                        final int vj = j;
                        JSONObject v = list.optJSONObject(j);
                        TextView r = row(v == null ? "Flux " + (j + 1) : v.optString("l", "Flux " + (j + 1)), variantCur[at] == j, () -> switchVariant(at, vj));
                        if (first == null) first = r;
                    }
                }
            }
        }
        boolean subsOn = false;
        for (Tracks.Group g : tracks.getGroups()) {
            if (g.getType() == C.TRACK_TYPE_TEXT && g.isSelected()) subsOn = true;
        }
        subsOn = subsOn && !params.disabledTrackTypes.contains(C.TRACK_TYPE_TEXT);
        if (panelAv) {
            header("Audio");
            int n = 0;
            for (Tracks.Group g : tracks.getGroups()) {
                if (g.getType() != C.TRACK_TYPE_AUDIO) continue;
                for (int i = 0; i < g.length; i++) {
                    if (!g.isTrackSupported(i)) continue;
                    n++;
                    final Tracks.Group gg = g;
                    final int ti = i;
                    Format f = g.getTrackFormat(i);
                    TextView r = row(language(f, n) + detail(f), g.isTrackSelected(i), () -> choose(C.TRACK_TYPE_AUDIO, gg, ti));
                    if (first == null) first = r;
                }
            }
            if (n == 0) {
                TextView one = text(16, 0xFFB8B8C0, false);
                one.setText("Une seule piste");
                one.setPadding(dp(14), dp(11), dp(14), dp(11));
                target.addView(one);
            }

            header("Sous-titres");
            int s = 0;
            TextView off = row("Désactivés", !subsOn, () -> {
                modeChosen = audioIsFrench() ? "vf" : "vo";
                player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                        .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true).build());
            });
            if (first == null) first = off;
            for (Tracks.Group g : tracks.getGroups()) {
                if (g.getType() != C.TRACK_TYPE_TEXT) continue;
                for (int i = 0; i < g.length; i++) {
                    s++;
                    final Tracks.Group gg = g;
                    final int ti = i;
                    Format tf = g.getTrackFormat(i);
                    String extra = subExtra(tf);
                    row(language(tf, s) + extra, subsOn && g.isTrackSelected(i), () -> choose(C.TRACK_TYPE_TEXT, gg, ti));
                }
            }
            if (subsOn) {
                header("Décalage : " + delayText());
                row("Plus tôt", false, () -> { shiftSubs(-500000); buildPanel(); });
                row("Plus tard", false, () -> { shiftSubs(500000); buildPanel(); });
            }
            View keepAv = keep >= 0 && keep < panelRows.size() ? panelRows.get(keep) : null;
            if (keepAv != null && keepAv.isFocusable()) keepAv.requestFocus();
            else if (panelSel != null) panelSel.requestFocus();
            else if (first != null) first.requestFocus();
            return;
        }

        // Réglages : seulement « activés / désactivés » pour les sous-titres (le choix des pistes est dans « Audio et sous-titres »)
        boolean anySubs = false;
        for (Tracks.Group g : tracks.getGroups()) if (g.getType() == C.TRACK_TYPE_TEXT) anySubs = true;
        if (anySubs) {
            header("Sous-titres");
            TextView on = row("Activés", subsOn, () -> {
                        TrackSelectionParameters.Builder b = player.getTrackSelectionParameters().buildUpon().setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false);
                boolean picked = false;
                for (Tracks.Group g : player.getCurrentTracks().getGroups()) if (g.getType() == C.TRACK_TYPE_TEXT && g.isSelected()) picked = true;
                if (!picked) {
                    for (Tracks.Group g : player.getCurrentTracks().getGroups()) {
                        if (g.getType() != C.TRACK_TYPE_TEXT || g.length == 0) continue;
                        b.setOverrideForType(new TrackSelectionOverride(g.getMediaTrackGroup(), 0));
                        break;
                    }
                }
                if (!audioIsFrench()) modeChosen = "vostfr";
                player.setTrackSelectionParameters(b.build());
            });
            TextView offSubs = row("Désactivés", !subsOn, () -> {
                        modeChosen = audioIsFrench() ? "vf" : "vo";
                player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                        .setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true).build());
            });
            if (first == null) first = on;
        }

        TreeSet<Integer> heights = new TreeSet<>();
        for (Tracks.Group g : tracks.getGroups()) {
            if (g.getType() != C.TRACK_TYPE_VIDEO) continue;
            for (int i = 0; i < g.length; i++) if (g.getTrackFormat(i).height > 0) heights.add(g.getTrackFormat(i).height);
        }
        if (heights.size() > 1) {
            header("Qualité de l'image");
            row("Auto", params.maxVideoHeight == Integer.MAX_VALUE, () -> player.setTrackSelectionParameters(
                    player.getTrackSelectionParameters().buildUpon().setMaxVideoSize(Integer.MAX_VALUE, Integer.MAX_VALUE).build()));
            for (Integer hgt : heights.descendingSet()) {
                final int cap = hgt;
                row(hgt + "p", params.maxVideoHeight == hgt, () -> player.setTrackSelectionParameters(
                        player.getTrackSelectionParameters().buildUpon().setMaxVideoSize(Integer.MAX_VALUE, cap).build()));
            }
        }

        header("Affichage");
        int mode = resizeMode();
        TextView fitRow = row("Ajusté (image entière)", mode == AspectRatioFrameLayout.RESIZE_MODE_FIT, () -> setAspect(AspectRatioFrameLayout.RESIZE_MODE_FIT));
        if (first == null) first = fitRow;
        row("Remplir l'écran (recadré)", mode == AspectRatioFrameLayout.RESIZE_MODE_ZOOM, () -> setAspect(AspectRatioFrameLayout.RESIZE_MODE_ZOOM));
        row("Étiré", mode == AspectRatioFrameLayout.RESIZE_MODE_FILL, () -> setAspect(AspectRatioFrameLayout.RESIZE_MODE_FILL));

        if (!live) {
            header("Vitesse");
            float speed = player.getPlaybackParameters().speed;
            for (float v : new float[] {0.75f, 1f, 1.25f, 1.5f, 2f}) {
                final float sp = v;
                row(v == 1f ? "Normale" : "×" + v, Math.abs(speed - v) < 0.01f, () -> {
                    player.setPlaybackParameters(new PlaybackParameters(sp));
                    buildPanel();
                });
            }
        }
        // Après un choix, la sélection reste sur la même ligne (au lieu de repartir tout en haut de la liste).
        View keepView = keep >= 0 && keep < panelRows.size() ? panelRows.get(keep) : null;
        if (keepView != null && keepView.isFocusable()) keepView.requestFocus();
        else if (panelSel != null) panelSel.requestFocus();
        else if (first != null) first.requestFocus();
    }

    /** Description JSON des qualités de la chaîne n° i de la liste, ou null (une seule qualité). */
    private JSONObject variantsAt(int i) {
        if (variantData == null || variantObj == null || i < 0 || i >= variantData.length || i >= variantObj.length) return null;
        String raw = variantData[i];
        if (raw == null || raw.isEmpty()) return null;
        if (variantObj[i] == null) {
            try {
                variantObj[i] = new JSONObject(raw);
            } catch (JSONException e) {
                variantData[i] = "";
                return null;
            }
        }
        return variantObj[i];
    }

    /** Même chaîne, autre qualité : on change seulement l'adresse du flux, le reste de la liste ne bouge pas. */
    private void switchVariant(int at, int j) {
        JSONObject vo = variantsAt(at);
        if (vo == null || player == null || at < 0 || at >= variantCur.length || variantCur[at] == j) return;
        JSONArray list = vo.optJSONArray("list");
        JSONObject v = list == null ? null : list.optJSONObject(j);
        if (v == null || v.optString("u", "").isEmpty()) return;
        variantCur[at] = j;
        try {
            picks.put(String.valueOf(at), j);
        } catch (JSONException ignored) {
            // le choix ne sera simplement pas mémorisé
        }
        if (alts != null && at < alts.length) alts[at] = v.optString("a", "");
        retried.remove(at);
        MediaItem old = player.getMediaItemAt(at);
        // Film : on reprend à la même minute dans l'autre version ; chaîne : on revient au direct.
        final long keepAt = live ? 0 : player.getCurrentPosition();
        player.replaceMediaItem(at, new MediaItem.Builder().setUri(v.optString("u")).setMediaMetadata(old.mediaMetadata).build());
        if (live || keepAt < 5000) player.seekToDefaultPosition(at); else player.seekTo(at, keepAt);
        player.prepare();
        player.play();
        say(v.optString("l", ""));
        buildPanel();
    }

    private String titleAt(int i) {
        CharSequence t = player.getMediaItemAt(i).mediaMetadata.title;
        return t == null ? "" : t.toString();
    }

    private static int clampInt(long v, int lo, int hi) {
        return (int) Math.max(lo, Math.min(hi, v));
    }

    private String delayText() {
        return subDelayUs == 0 ? "0 s" : String.format(Locale.FRENCH, "%+.1f s", subDelayUs / 1e6);
    }

    private void shiftSubs(long us) {
        subDelayUs += us;
        if (vlc != null) vlc.setSubtitleDelay(subDelayUs);
    }

    /**
     * ExoPlayer n'a pas de réglage de décalage : les moteurs de sous-titres sont enveloppés, seule l'heure qu'on leur donne change.
     * Leur fin de lecture ne doit pas retarder celle du film : ils sont finis dès que toutes les répliques sont lues.
     */
    /** Décalage choisi dans le lecteur affiché (aucun dans la vignette). */
    private static long delayNow() {
        PlayerActivity a = showing.get();
        return a == null || a.isFinishing() ? 0 : a.subDelayUs;
    }

    private static Renderer delayed(Renderer r) {
        return (Renderer) Proxy.newProxyInstance(Renderer.class.getClassLoader(), new Class<?>[] {Renderer.class}, (self, m, a) -> {
            String name = m.getName();
            if ("equals".equals(name)) return self == a[0];
            if ("hashCode".equals(name)) return System.identityHashCode(self);
            if ("isEnded".equals(name)) return r.isEnded() || r.hasReadStreamToEnd();
            try {
                return "render".equals(name) ? m.invoke(r, (Long) a[0] - delayNow(), a[1]) : m.invoke(r, a);
            } catch (InvocationTargetException e) {
                throw e.getCause() == null ? e : e.getCause();
            }
        });
    }

    /** « Passer l'intro » : 5 premières minutes d'un épisode avec les commandes, et de lui-même 12 s là où la série l'a déjà passée (mêmes règles que src/skip.js). */
    private double[] marksNow() {
        if (player == null || live) return null;
        int i = player.getCurrentMediaItemIndex(), n = marks.length;
        long dur = player.getDuration();
        if (i < 0 || i >= n || dur == C.TIME_UNSET || dur <= 0) return null;
        double d = dur / 1000.0;
        double[] m = marks[i], o = {-1, -1, -1, -1, -1};
        if (m[1] > m[0] && m[0] >= 0 && m[1] < d * 0.5 && m[1] - m[0] < 400) { o[0] = m[0]; o[1] = m[1]; }
        if (m[3] > m[2] && m[2] >= 0 && m[3] < d * 0.4) { o[2] = m[2]; o[3] = m[3]; }
        if (m[4] > d * 0.5 && m[4] < d - 5) o[4] = m[4];
        return o;
    }

    /** Intro ou résumé en cours d'après les repères exacts : renseigne exLabel et exTo (sinon null). */
    private void exactNow() {
        exLabel = null; exTo = -1;
        double[] m = marksNow();
        if (m == null || locked || panel.getVisibility() == View.VISIBLE || langDlg.getVisibility() == View.VISIBLE || nextCard.getVisibility() == View.VISIBLE) return;
        double t = player.getCurrentPosition() / 1000.0;
        if (m[1] >= 0 && t >= m[0] && t < m[1] - 1) { exLabel = "Passer l’intro"; exTo = m[1]; }
        else if (m[3] >= 0 && t >= m[2] && t < m[3] - 1) { exLabel = "Passer le résumé"; exTo = m[3]; }
    }

    private boolean introDue() {
        exactNow();
        if (exLabel != null) return true;
        if (true) return false; // « Passer l'intro » retiré (28/12/2026) : sans le moment exact de l'intro, le saut tombait mal ; code gardé, désactivé
        if (!seriesMode || locked || player == null || introDone == player.getCurrentMediaItemIndex()) return false;
        if (panel.getVisibility() == View.VISIBLE || langDlg.getVisibility() == View.VISIBLE || nextCard.getVisibility() == View.VISIBLE) return false;
        long dur = player.getDuration(), pos = player.getCurrentPosition();
        if (dur == C.TIME_UNSET || dur <= 600000 || pos < 3000 || pos > 300000) return false;
        return controls || (introStart >= 0 && pos >= introStart * 1000L - 3000 && pos <= introStart * 1000L + 12000);
    }

    private void updateIntro() {
        // Télévision, commandes affichées : le bouton est une pastille de la rangée du bas (buildPills).
        int v = introDue() && !(tvVod && controls) ? View.VISIBLE : View.GONE;
        if (exLabel != null) { String lb = exLabel + (tvVod ? "  ·  OK" : ""); if (!lb.contentEquals(introBtn.getText())) introBtn.setText(lb); }
        if (introBtn.getVisibility() != v) introBtn.setVisibility(v);
    }

    private void skipIntro() {
        if (player == null) return;
        exactNow();
        if (exLabel != null) { player.seekTo(Math.round(exTo * 1000)); introBtn.setVisibility(View.GONE); refresh(); return; }
        long from = player.getCurrentPosition();
        introCur = introLen > 0 ? introLen : 85;
        introDone = player.getCurrentMediaItemIndex();
        introAt = System.currentTimeMillis();
        introOwn = true;
        learnedIs = introStart = clampInt(from / 1000, 1, 600);
        player.seekTo(Math.min(from + Math.round(introCur * 1000), player.getDuration() - 30000));
        refresh();
    }

    /** Épisode suivant demandé avant la fin sans la carte : le reste est considéré comme le générique de fin. */
    private void learnCreditsIfEarly() {
        if (player == null || nextCard.getVisibility() == View.VISIBLE) return;
        long dur = player.getDuration();
        long left = dur == C.TIME_UNSET ? 0 : dur - player.getCurrentPosition();
        if (left > 20000) {
            learnedCr = clampInt(left / 1000, 15, 360);
            creditsLead = learnedCr;
        }
    }

    private void playNextNow() {
        if (player == null || !player.hasNextMediaItem()) return;
        if (player instanceof ExoPlayer) ((ExoPlayer) player).setPauseAtEndOfMediaItems(!autoNextOn);
        player.seekToNextMediaItem();
        player.play();
        nextCard.setVisibility(View.GONE);
    }

    private void dismissNext() {
        if (player != null) {
            nextDismissed = player.getCurrentMediaItemIndex();
            long dur = player.getDuration();
            if (dur != C.TIME_UNSET) {
                learnedCr = clampInt((dur - player.getCurrentPosition()) / 1000, 15, 360);
                creditsLead = learnedCr;
            }
        }
        // Enchaînement automatique refusé : la carte reste (bouton « Épisode suivant »), la lecture s'arrête à la fin de l'épisode.
        if (player instanceof ExoPlayer) ((ExoPlayer) player).setPauseAtEndOfMediaItems(true);
        // La vidéo reste seule à l'écran : panneau fermé, commandes masquées.
        if (panel.getVisibility() == View.VISIBLE) { panel.setVisibility(View.GONE); root.requestFocus(); }
        showControls(false);
    }

    /** Affiche la carte « Épisode suivant » dès le générique de fin (appris par série, sinon 3 % de la durée entre 25 et 75 s) ; enchaînement automatique 8 s plus tard. */
    private final Runnable nextTick = this::updateNext;

    private void updateNext() {
        if (live || player == null || nextCard == null) return;
        long dur = player.getDuration();
        long pos = player.getCurrentPosition();
        double[] mk = marksNow();
        long lead = mk != null && mk[4] > 0 && dur != C.TIME_UNSET ? Math.max(1000L, dur - Math.round(mk[4] * 1000)) : creditsLead > 0 ? creditsLead * 1000L : Math.max(20000L, Math.min(50000L, dur == C.TIME_UNSET ? 0 : dur * 2 / 100));
        boolean show = player.hasNextMediaItem() && dur != C.TIME_UNSET && dur > 120000 && dur - pos <= lead
                && panel.getVisibility() != View.VISIBLE;
        if (!show) {
            nextShownAt = -1;
            if (nextCard.getVisibility() != View.GONE) nextCard.setVisibility(View.GONE);
            return;
        }
        if (nextShownAt < 0) nextShownAt = pos;
        boolean manual = nextDismissed == player.getCurrentMediaItemIndex();
        // Le remplissage monte jusqu'à la fin réelle de l'épisode ; sans enchaînement automatique ou après « Voir le générique », la pastille est pleine.
        float f = manual || !autoNextOn || lead <= 0 ? 1f : Math.max(0f, Math.min(1f, 1f - (dur - pos) / (float) lead));
        nextFill.setLevel(Math.round(f * 10000));
        handler.removeCallbacks(nextTick);
        if (!manual && autoNextOn && player.isPlaying()) handler.postDelayed(nextTick, 33); // remplissage continu entre deux mises à jour
        FrameLayout.LayoutParams ncl = (FrameLayout.LayoutParams) nextCard.getLayoutParams();
        // Au-dessus de la barre de commandes quand elle est affichée ; au-dessus des sous-titres quand il y en a (ils occupent le bas de l'image).
        boolean subs = false;
        try { subs = player.getCurrentTracks().isTypeSelected(C.TRACK_TYPE_TEXT); } catch (Exception e) { /* pas de pistes */ }
        int want = controls ? dp(tvVod ? 190 : 112) : (subs ? Math.max(dp(28), (int) (root.getHeight() * 0.27f)) : dp(28));
        boolean narrow = root.getWidth() > 0 && root.getWidth() < dp(430);
        nextIgnore.setText(narrow ? "Générique" : "Voir le générique");
        if (nextGo != null) nextGo.setText(narrow ? "▶ Ép. suivant" : "▶  Épisode suivant");
        if (ncl.bottomMargin != want) { ncl.bottomMargin = want; nextCard.setLayoutParams(ncl); }
        if (nextIgnore != null) nextIgnore.setVisibility(manual ? View.GONE : View.VISIBLE);
        if (nextCard.getVisibility() != View.VISIBLE) nextCard.setVisibility(View.VISIBLE);
    }

    /** Bouton sélectionné au moment d'ouvrir le panneau (rien si le panneau est déjà ouvert ou si aucune commande n'est sélectionnée). */
    private void notePanelFrom() {
        if (panel.getVisibility() == View.VISIBLE) return;
        View f = root.findFocus();
        panelFrom = f != null && f != root && isCtl(f) ? f : null;
    }

    private void openEpisodes() {
        if (player == null) return;
        notePanelFrom();
        showControls(false);
        episodesView = true;
        viewSeason = null;
        seasonsView = false;
        panelAv = false;
        panel.setVisibility(View.VISIBLE);
        buildPanel();
    }

    private void buildEpisodes() {
        layoutPanel(false);
        boolean pics = !live && stills != null;
        notePct();
        stillWait.clear();
        if (pics || live) {
            // Vignettes ou chaînes : panneau plus large, fond translucide qui s'estompe vers l'image.
            FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) panel.getLayoutParams();
            lp.width = dp(live ? (phone ? 360 : 420) : phone ? 400 : 460);
            panel.setLayoutParams(lp);
            panel.setBackground(new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, new int[] {0x55101018, 0xE6101018, 0xF2101018}));
        }
        int now = player.getCurrentMediaItemIndex();
        java.util.LinkedHashMap<String, java.util.List<Integer>> seasons = live ? new java.util.LinkedHashMap<>() : seasons();
        boolean many = seasons.size() > 1;
        String playing = seasonAt(now);
        if (viewSeason == null || !seasons.containsKey(viewSeason)) viewSeason = playing;
        View current = null;
        if (many && seasonsView) {
            bigTitle("Saisons");
            for (java.util.Map.Entry<String, java.util.List<Integer>> e : seasons.entrySet()) {
                View r = seasonRow(e.getKey(), e.getValue(), pics, e.getKey().equals(playing), () -> showSeasons(false, e.getKey()));
                if (e.getKey().equals(viewSeason)) current = r;
            }
        } else {
            if (many) seasonHead = seasonHeader("Saison " + viewSeason);
            else header(live ? "Chaînes" : "Épisodes");
            View first = null;
            for (int i = 0; i < player.getMediaItemCount(); i++) {
                if (many && !viewSeason.equals(seasonAt(i))) continue;
                final int at = i;
                Runnable go = () -> {
                    if (live) { // la nouvelle chaîne s'affiche avec son bandeau
                        panelFrom = null;
                        closePanel();
                        goChannel(base + at);
                        showControls(true);
                        return;
                    }
                    closePanel();
                    // Épisode entamé : il reprend où il s'est arrêté ; celui en cours continue.
                    if (at != player.getCurrentMediaItemIndex()) player.seekTo(at, at < resumes.length ? resumes[at] * 1000L : 0);
                    player.play();
                    showControls(true);
                };
                View r = live ? channelRow(i, i == now, go) : pics ? episodeRow(i, i == now, go) : row(titleAt(i), i == now, go);
                if (first == null) first = r;
                if (i == now) current = r;
            }
            if (current == null) current = first; // autre saison que celle en cours : on part de son premier épisode
        }
        if (current != null) {
            current.requestFocus();
            // Une ligne pas encore mesurée peut refuser la sélection (elle restait sur Lecture) : on la redonne une fois la liste posée.
            final View c = current;
            c.addOnLayoutChangeListener(new View.OnLayoutChangeListener() {
                @Override public void onLayoutChange(View v, int l, int t, int r, int b, int ol, int ot, int or, int ob) {
                    c.removeOnLayoutChangeListener(this);
                    panel.post(() -> {
                        if (panel.getVisibility() != View.VISIBLE || !panelRows.contains(c)) return;
                        View f = panel.findFocus();
                        if (f == null || !panelRows.contains(f)) c.requestFocus();
                        panel.scrollTo(0, Math.max(0, c.getTop() - panel.getHeight() / 3));
                    });
                }
            });
        }
        final View head = seasonHead;
        // Le titre de saison colle au haut du panneau : la marge du haut passe dans le titre.
        if (head != null) panelList.setPadding(panelList.getPaddingLeft(), 0, panelList.getPaddingRight(), panelList.getPaddingBottom());
        if (pics || head != null) {
            panel.setOnScrollChangeListener((v, x, y, ox, oy) -> {
                if (head != null) { // le titre de la saison reste en haut ; la ligne sélectionnée ne passe pas dessous
                    head.setTranslationY(y);
                    head.getBackground().setAlpha(Math.min(255, y * 255 / Math.max(1, dp(16)))); // fond seulement quand la liste passe dessous
                    View f = panel.findFocus();
                    if (f != null && f != head && !panel.isInTouchMode() && panelRows.contains(f) && f.getTop() < y + head.getHeight())
                        panel.scrollTo(0, Math.max(0, f.getTop() - head.getHeight()));
                }
                nearStills();
            });
            if (pics) panel.post(this::nearStills);
        }
    }

    /** Numéro de saison d'un épisode de la liste (« S2 : E4 … »), vide pour un autre titre. */
    private String seasonAt(int i) {
        String raw = epis != null && i >= 0 && i < epis.length && epis[i] != null ? epis[i] : "";
        int cut = raw.indexOf(" : E");
        return raw.startsWith("S") && cut > 1 ? raw.substring(1, cut) : "";
    }

    /** Saisons présentes dans la liste, dans l'ordre, avec les places de leurs épisodes. */
    private java.util.LinkedHashMap<String, java.util.List<Integer>> seasons() {
        java.util.LinkedHashMap<String, java.util.List<Integer>> out = new java.util.LinkedHashMap<>();
        for (int i = 0; i < player.getMediaItemCount(); i++) {
            String s = seasonAt(i);
            if (s.isEmpty()) continue;
            if (!out.containsKey(s)) out.put(s, new ArrayList<>());
            out.get(s).add(i);
        }
        return out;
    }

    /** Passe de la liste des épisodes à celle des saisons, ou l'inverse, dans un glissement en fondu. */
    private void showSeasons(boolean list, String season) {
        seasonsView = list;
        if (season != null) viewSeason = season;
        buildPanel();
        panel.scrollTo(0, 0);
        panelList.animate().cancel();
        panelList.setAlpha(0f);
        panelList.setTranslationX(dp(list ? -36 : 36));
        panelList.animate().alpha(1f).translationX(0).setDuration(240).setInterpolator(new android.view.animation.DecelerateInterpolator(1.6f)).start();
    }

    /** Grand titre du panneau (« Saisons »), à la même place que celui d'une saison. */
    private void bigTitle(String label) {
        TextView h = text(22, Color.WHITE, true);
        h.setShadowLayer(0, 0, 0, 0);
        h.setText(label);
        h.setPadding(dp(18), dp(10), dp(14), dp(12));
        target.addView(h);
    }

    /** Titre « ‹  Saison 2 », en haut de la liste des épisodes : ouvre la liste des saisons. */
    private View seasonHeader(String label) {
        FrameLayout bar = new FrameLayout(this);
        bar.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] {0xFF101018, 0xFF101018, 0xFF101018, 0x00101018}));
        bar.getBackground().setAlpha(0);
        TextView h = text(22, Color.WHITE, true);
        h.setShadowLayer(0, 0, 0, 0);
        h.setText("‹   " + label);
        h.setPadding(dp(18), dp(8), dp(18), dp(10));
        h.setBackground(episodeVeil());
        TvMode.focus(h);
        h.setClickable(true);
        h.setOnClickListener(v -> showSeasons(true, null));
        bar.addView(h, new FrameLayout.LayoutParams(-2, -2));
        bar.setPadding(0, dp(22), 0, dp(8));
        bar.setTranslationZ(dp(2));
        bar.setOutlineProvider(null);
        target.addView(bar, new LinearLayout.LayoutParams(-1, -2));
        panelRows.add(h);
        return bar;
    }

    /** Ligne de saison : vignette d'un de ses épisodes, numéro, nombre d'épisodes et avancement. */
    private View seasonRow(String season, java.util.List<Integer> at, boolean pics, boolean playing, Runnable action) {
        String count = at.size() + (at.size() > 1 ? " épisodes" : " épisode");
        if (!pics) return row("Saison " + season + "  ·  " + count, playing, action);
        int still = at.get(0), sum = 0;
        for (int i : at) sum += i < pcts.length ? Math.min(100, pcts[i]) : 0;
        for (int i : at) if (stills != null && i < stills.length && stills[i] != null && stills[i].startsWith("http")) { still = i; break; }
        int pct = sum == 0 ? 0 : Math.max(1, sum / at.size());
        boolean shown = stills != null && still < stills.length && stills[still] != null && stills[still].startsWith("http");
        return thumbRow(still, shown ? "" : season, pct, "Saison " + season, playing ? "En cours · " + count : count, "", action);
    }

    /** Charge les vignettes des lignes visibles et d'un écran de chaque côté : une longue série ne charge pas des centaines d'images d'un coup. */
    private void nearStills() {
        int h = panel.getHeight(), top = panel.getScrollY() - h, bottom = panel.getScrollY() + 2 * h;
        for (java.util.Iterator<Object[]> it = stillWait.iterator(); it.hasNext();) {
            Object[] w = it.next();
            View r = (View) w[0];
            if (r.getBottom() < top || r.getTop() > bottom) continue;
            it.remove();
            loadStill((String) w[1], (ImageView) w[2]);
        }
    }

    /** Ligne de chaîne : numéro, nom et programme en cours s'il est connu ; point rouge sur la chaîne regardée. */
    private View channelRow(int i, boolean selected, Runnable action) {
        String t = titleAt(i), num = "";
        int cut = t.indexOf(" · ");
        if (cut > 0 && t.substring(0, cut).matches("\\d+")) { num = t.substring(0, cut); t = t.substring(cut + 3); }
        LinearLayout r = new LinearLayout(this);
        r.setOrientation(LinearLayout.HORIZONTAL);
        r.setGravity(Gravity.CENTER_VERTICAL);
        r.setPadding(dp(8), dp(9), dp(16), dp(9));
        r.setMinimumHeight(dp(56));
        r.setBackground(episodeVeil());
        TextView n = text(14, 0x99FFFFFF, true);
        n.setShadowLayer(0, 0, 0, 0);
        n.setText(num);
        n.setGravity(Gravity.END);
        n.setMinWidth(dp(40));
        r.addView(n, new LinearLayout.LayoutParams(-2, -2));
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        TextView tt = text(phone ? 15 : 17, selected ? Color.WHITE : 0xD6FFFFFF, true);
        tt.setShadowLayer(0, 0, 0, 0);
        tt.setText(t);
        tt.setSingleLine(true);
        tt.setEllipsize(android.text.TextUtils.TruncateAt.END);
        col.addView(tt);
        Object[] p = programme(i);
        if (p != null) {
            TextView st = text(13, 0xB3FFFFFF, false);
            st.setShadowLayer(0, 0, 0, 0);
            st.setText((String) p[2]);
            st.setSingleLine(true);
            st.setEllipsize(android.text.TextUtils.TruncateAt.END);
            st.setPadding(0, dp(2), 0, 0);
            col.addView(st);
        }
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(0, -2, 1f);
        cp.leftMargin = dp(14);
        cp.rightMargin = dp(12);
        r.addView(col, cp);
        if (selected) {
            View dot = new View(this);
            GradientDrawable d = new GradientDrawable();
            d.setShape(GradientDrawable.OVAL);
            d.setColor(RED);
            dot.setBackground(d);
            r.addView(dot, new LinearLayout.LayoutParams(dp(8), dp(8)));
        }
        r.setOnFocusChangeListener((v, on) -> tt.setTextColor(on || selected ? Color.WHITE : 0xD6FFFFFF));
        TvMode.focus(r);
        r.setClickable(true);
        r.setOnClickListener(v -> action.run());
        target.addView(r);
        panelRows.add(r);
        return r;
    }

    /** Ligne d'épisode : grande vignette qui apparaît en fondu, numéro, titre et saison. */
    private View episodeRow(int i, boolean selected, Runnable action) {
        String t = titleAt(i), sub = "";
        String raw = epis != null && i < epis.length ? epis[i] : "";
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("^S(\\d+) : E(\\d+)(?: « (.*) »)?$").matcher(raw);
        if (m.matches()) {
            sub = "Saison " + m.group(1) + " · Épisode " + m.group(2);
            t = m.group(3) != null && !m.group(3).isEmpty() ? m.group(3) : "Épisode " + m.group(2);
        }
        if (selected) sub = sub.isEmpty() ? "En cours" : "En cours · " + sub; // repère discret, le titre reste blanc
        String plot = plots != null && i < plots.length ? plots[i] : "";
        return thumbRow(i, m.matches() ? m.group(2) : String.valueOf(i + 1), i < pcts.length ? Math.min(100, pcts[i]) : 0, t, sub, plot, action);
    }

    /** Vignette à gauche (numéro, avancement), titre, sous-titre et résumé court : un épisode ou une saison. */
    private View thumbRow(int i, String number, int pct, String t, String sub, String plot, Runnable action) {
        LinearLayout r = new LinearLayout(this);
        r.setOrientation(LinearLayout.HORIZONTAL);
        r.setGravity(Gravity.CENTER_VERTICAL);
        r.setPadding(dp(10), dp(8), dp(12), dp(8));
        r.setClipToPadding(false); // la vignette sélectionnée déborde un peu
        r.setClipChildren(false);
        r.setBackground(episodeVeil());
        final int w = dp(phone ? 138 : 160), hh = w * 9 / 16, rad = dp(8);
        final FrameLayout th = new FrameLayout(this);
        th.setBackgroundColor(0xFF1B1D27);
        th.setOutlineProvider(new android.view.ViewOutlineProvider() {
            @Override public void getOutline(View v, android.graphics.Outline o) { o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), rad); }
        });
        th.setClipToOutline(true);
        final ImageView img = new ImageView(this);
        img.setScaleType(ImageView.ScaleType.CENTER_CROP);
        img.setAlpha(0f);
        th.addView(img, new FrameLayout.LayoutParams(-1, -1));
        final View shade = new View(this); // fondu vers le bas : le numéro reste lisible sur toutes les images
        shade.setBackground(new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] {0x00000000, 0x99000000}));
        th.addView(shade, new FrameLayout.LayoutParams(-1, -1));
        TextView n = text(13, Color.WHITE, true);
        n.setShadowLayer(0, 0, 0, 0);
        n.setText(number);
        FrameLayout.LayoutParams np = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.START);
        np.leftMargin = dp(8);
        np.bottomMargin = dp(pct > 0 ? 6 : 4);
        th.addView(n, np);
        if (pct > 0) { // avancement : trait rouge au ras de la vignette
            FrameLayout bar = new FrameLayout(this);
            bar.setBackgroundColor(0x52FFFFFF);
            View done = new View(this);
            done.setBackgroundColor(0xFFEE1C25);
            bar.addView(done, new FrameLayout.LayoutParams(w * Math.max(3, pct) / 100, -1));
            th.addView(bar, new FrameLayout.LayoutParams(-1, dp(4), Gravity.BOTTOM));
        }
        android.graphics.ColorMatrix vm = new android.graphics.ColorMatrix();
        vm.setSaturation(1.6f);
        android.graphics.ColorMatrix lm = new android.graphics.ColorMatrix();
        lm.setScale(1.15f, 1.15f, 1.15f, 1f); // un peu plus de lumière
        vm.postConcat(lm);
        final android.graphics.ColorMatrixColorFilter vivid = new android.graphics.ColorMatrixColorFilter(vm);
        r.addView(th, new LinearLayout.LayoutParams(w, hh));
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        final TextView tt = text(phone ? 15 : 16, 0xD6FFFFFF, true);
        tt.setShadowLayer(0, 0, 0, 0);
        tt.setText(t);
        tt.setMaxLines(2);
        tt.setEllipsize(android.text.TextUtils.TruncateAt.END);
        col.addView(tt);
        if (!sub.isEmpty()) {
            TextView st = text(12, 0xB3FFFFFF, false);
            st.setShadowLayer(0, 0, 0, 0);
            st.setText(sub);
            st.setPadding(0, dp(3), 0, 0);
            col.addView(st);
        }
        if (plot != null && !plot.trim().isEmpty()) { // résumé court, deux lignes
            TextView pt = text(12, 0x99FFFFFF, false);
            pt.setShadowLayer(0, 0, 0, 0);
            pt.setText(plot.trim());
            pt.setMaxLines(2);
            pt.setEllipsize(android.text.TextUtils.TruncateAt.END);
            pt.setPadding(0, dp(4), 0, 0);
            col.addView(pt);
        }
        LinearLayout.LayoutParams cp = new LinearLayout.LayoutParams(0, -2, 1f);
        cp.leftMargin = dp(14);
        r.addView(col, cp);
        // Sélection : la vignette s'agrandit et prend des couleurs plus vives ; le texte reste blanc.
        r.setOnFocusChangeListener((v, on) -> {
            img.setColorFilter(on ? vivid : null);
            shade.setAlpha(on ? 0.45f : 1f);
            th.animate().scaleX(on ? 1.06f : 1f).scaleY(on ? 1.06f : 1f).setDuration(180).setInterpolator(new android.view.animation.DecelerateInterpolator()).start();
            tt.setTextColor(on ? Color.WHITE : 0xD6FFFFFF);
        });
        TvMode.focus(r);
        r.setClickable(true);
        r.setOnClickListener(v -> action.run());
        target.addView(r);
        panelRows.add(r);
        String u = stills != null && i < stills.length ? stills[i] : "";
        if (u != null && u.startsWith("http")) stillWait.add(new Object[] {r, u, img});
        return r;
    }

    /** Fond d'un épisode : voile en dégradé qui apparaît et disparaît en fondu à la sélection (ou au toucher). */
    private StateListDrawable episodeVeil() {
        GradientDrawable f = new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, new int[] {0x38FFFFFF, 0x0AFFFFFF});
        f.setCornerRadius(dp(13));
        StateListDrawable d = new StateListDrawable();
        d.addState(new int[] {android.R.attr.state_focused}, f);
        d.addState(new int[] {android.R.attr.state_pressed}, f);
        d.addState(new int[] {}, new android.graphics.drawable.ColorDrawable(0x00000000));
        d.setEnterFadeDuration(160);
        d.setExitFadeDuration(200);
        return d;
    }

    /** Charge une vignette en arrière-plan puis l'affiche en fondu ; rien ne s'affiche si le réseau échoue (le fond sombre et le numéro restent). */
    private void loadStill(final String u, final ImageView into) {
        Bitmap have;
        synchronized (STILLS) { have = STILLS.get(u); }
        if (have != null) { into.setImageBitmap(have); into.setAlpha(1f); return; }
        STILL_POOL.execute(() -> {
            try {
                java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(u).openConnection();
                c.setConnectTimeout(8000);
                c.setReadTimeout(8000);
                android.graphics.BitmapFactory.Options opt = new android.graphics.BitmapFactory.Options();
                opt.inPreferredConfig = Bitmap.Config.RGB_565; // moitié moins de mémoire
                if (c.getContentLength() > 400_000) opt.inSampleSize = 4; // grande image du serveur
                Bitmap b = android.graphics.BitmapFactory.decodeStream(c.getInputStream(), null, opt);
                c.disconnect();
                if (b == null) return;
                synchronized (STILLS) { if (STILLS.size() > 120) STILLS.clear(); STILLS.put(u, b); }
                handler.post(() -> { into.setImageBitmap(b); into.animate().alpha(1f).setDuration(260).start(); });
            } catch (Exception e) { /* pas de vignette */ }
        });
    }

    /** VlcPlayerActivity : même interface, moteur VLC. */
    protected boolean vlcEngine() {
        return false;
    }

    private int resizeMode() {
        return view != null ? view.getResizeMode() : vlcResize;
    }

    private void resize(int mode) {
        if (view != null) view.setResizeMode(mode);
        else {
            vlcResize = mode;
            if (vlc != null) vlc.setResizeMode(mode);
        }
    }

    private void setAspect(int mode) {
        resize(mode);
        zoomed = mode == AspectRatioFrameLayout.RESIZE_MODE_ZOOM;
        buildPanel();
        buildPills();
    }

    private void openPanel() {
        openPanel(false);
    }

    /** av = true : « Audio et sous-titres » ; false : réglages (roue crantée). */
    private void openPanel(boolean av) {
        if (player == null) return;
        notePanelFrom();
        panelAv = av;
        episodesView = false;
        showControls(false);
        panel.setVisibility(View.VISIBLE); // visible avant la construction : une vue masquée ne prend pas le focus
        buildPanel();
        if (panelSel == null) panel.scrollTo(0, 0);
        panel.post(() -> {
            if (panel.getVisibility() == View.VISIBLE && panel.findFocus() == null && !panelRows.isEmpty()) {
                for (View r : panelRows) if (r.isFocusable()) { r.requestFocus(); break; }
            }
        });
    }

    private void closePanel() {
        episodesView = false;
        boolean wasAv = panelAv;
        panel.setVisibility(View.GONE);
        root.requestFocus();
        // Télévision : on revient sur le bouton d'où l'on vient (« Épisodes », « Autres… »), pas sur le bouton Retour.
        View from = panelFrom;
        panelFrom = null;
        if (tvLive && from != null) tvNav = true;
        if (!phone && from != null && from.isAttachedToWindow() && from.isFocusable()) {
            showControls(true);
            from.requestFocus();
        } else if (!phone && wasAv && otherPill != null && otherPill.isFocusable()) {
            showControls(true);
            otherPill.requestFocus();
        }
    }

    /** Télévision, boîtier Android TV ou « Mode TV » du téléphone : commandes pensées pour la télécommande. */
    private boolean isTv() {
        return TvMode.real(this) || TvMode.on(this);
    }

    @Override
    protected void attachBaseContext(Context base) {
        super.attachBaseContext(TvMode.wrap(base));
    }

    private static boolean overView(View v, MotionEvent e, int pad) {
        int[] where = new int[2];
        v.getLocationOnScreen(where);
        float x = e.getRawX();
        float y = e.getRawY();
        return x >= where[0] - pad && x <= where[0] + v.getWidth() + pad && y >= where[1] - pad && y <= where[1] + v.getHeight() + pad;
    }

    /** Le doigt est-il sur la barre de progression ? (téléphone : la barre elle-même ; télévision : le bas de l'écran) */
    private boolean overBar(MotionEvent e) {
        if (!phone && !tvVod) return e.getY() > root.getHeight() - dp(70);
        return overView(bar, e, dp(tvVod ? 22 : 14));
    }

    private float barFrac(MotionEvent e) {
        if (!phone && !tvVod) return Math.max(0, Math.min(1, (e.getX() - dp(28)) / Math.max(1, root.getWidth() - dp(56))));
        int[] where = new int[2];
        bar.getLocationOnScreen(where);
        return Math.max(0, Math.min(1, (e.getRawX() - where[0]) / Math.max(1, bar.getWidth())));
    }

    /** Téléphone : temps restant (comme Netflix) ; télévision : « position / durée ». */
    private String timeText(long pos, long dur) {
        if (dur == C.TIME_UNSET || dur <= 0) return clock(pos);
        return phone ? clock(dur - pos) : clock(pos) + " / " + clock(dur);
    }

    private float currentBrightness() {
        float cur = getWindow().getAttributes().screenBrightness;
        if (cur >= 0) return cur;
        try {
            return android.provider.Settings.System.getInt(getContentResolver(), android.provider.Settings.System.SCREEN_BRIGHTNESS) / 255f;
        } catch (Exception ex) {
            return 0.5f;
        }
    }

    private void setBrightness(float value) {
        float v = Math.max(0.02f, Math.min(1f, value));
        WindowManager.LayoutParams lp = getWindow().getAttributes();
        lp.screenBrightness = v;
        getWindow().setAttributes(lp);
        if (lum != null) {
            lum.frac = v;
            lum.invalidate();
        }
    }

    /** Bouton de la rangée du bas : icône + légende (toute la zone est cliquable). */
    private LinearLayout tool(int kind, String label, Runnable action) {
        LinearLayout t = new LinearLayout(this);
        t.setOrientation(LinearLayout.HORIZONTAL);
        t.setGravity(Gravity.CENTER);
        t.setClickable(true);
        TvMode.focus(t);
        t.setOnClickListener(v -> action.run());
        Icon ic = new Icon(this, kind);
        ic.setClickable(false);
        ic.setFocusable(false);
        t.addView(ic, new LinearLayout.LayoutParams(dp(24), dp(24)));
        TextView l = text(13, Color.WHITE, true);
        l.setText(label);
        l.setSingleLine(true);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
        lp.leftMargin = dp(8);
        t.addView(l, lp);
        return t;
    }

    private void lock(boolean on) {
        locked = on;
        if (on) {
            showControls(false);
            showUnlock();
        } else {
            handler.removeCallbacks(unlockHide);
            unlockBtn.setVisibility(View.GONE);
            showControls(true);
        }
    }

    private void showUnlock() {
        unlockBtn.setVisibility(View.VISIBLE);
        handler.removeCallbacks(unlockHide);
        handler.postDelayed(unlockHide, 2500);
    }

    private LinearLayout langColumn(LinearLayout cols, String title) {
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        TextView h = text(22, Color.WHITE, true);
        h.setText(title);
        h.setPadding(dp(14), 0, dp(14), dp(8));
        col.addView(h);
        ScrollView sv = new ScrollView(this);
        LinearLayout list = new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        sv.addView(list, new FrameLayout.LayoutParams(-1, -2));
        col.addView(sv, new LinearLayout.LayoutParams(-1, 0, 1f));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, -1, 1f);
        lp.leftMargin = dp(8);
        lp.rightMargin = dp(8);
        cols.addView(col, lp);
        return list;
    }

    private TextView langButton(String label, boolean primary) {
        TextView t = text(16, primary ? Color.BLACK : Color.WHITE, true);
        t.setText(label);
        t.setGravity(Gravity.CENTER);
        t.setPadding(dp(30), dp(12), dp(30), dp(12));
        t.setBackground(focusable(primary ? Color.WHITE : 0xFF3A3A40, primary ? Color.WHITE : 0xFF55555C, dp(8)));
        TvMode.focus(t);
        t.setClickable(true);
        return t;
    }

    private void langRow(LinearLayout col, String label, boolean selected, Runnable action) {
        TextView r = text(16, Color.WHITE, selected);
        r.setText((selected ? "✓   " : "      ") + label);
        r.setPadding(dp(14), dp(12), dp(14), dp(12));
        if (selected) {
            GradientDrawable outline = new GradientDrawable();
            outline.setColor(0x14FFFFFF);
            outline.setCornerRadius(dp(10));
            outline.setStroke(dp(2), Color.WHITE);
            r.setBackground(outline);
        } else {
            r.setBackground(focusable(0x00000000, 0x33FFFFFF, dp(10)));
        }
        TvMode.focus(r);
        r.setClickable(true);
        r.setOnClickListener(v -> action.run());
        col.addView(r);
    }

    private void langNote(LinearLayout col, String message) {
        TextView n = text(14, 0xAAFFFFFF, false);
        n.setText(message);
        n.setPadding(dp(14), dp(12), dp(14), dp(12));
        col.addView(n);
    }

    private static boolean sameTrack(Pick p, Tracks.Group g, int i) {
        return p != null && p.track == i && p.group.getMediaTrackGroup().equals(g.getMediaTrackGroup());
    }

    private void openLangs() {
        if (player == null) return;
        pickA = null;
        pickS = null;
        boolean subs = subtitlesOn();
        for (Tracks.Group g : player.getCurrentTracks().getGroups()) {
            for (int i = 0; i < g.length; i++) {
                if (!g.isTrackSelected(i)) continue;
                if (g.getType() == C.TRACK_TYPE_AUDIO && g.isTrackSupported(i)) pickA = new Pick(g, i);
                if (g.getType() == C.TRACK_TYPE_TEXT && subs) pickS = new Pick(g, i);
            }
        }
        showControls(false);
        buildLangs();
        langDlg.setVisibility(View.VISIBLE);
    }

    private void buildLangs() {
        langAudio.removeAllViews();
        langSubs.removeAllViews();
        Tracks tracks = player.getCurrentTracks();
        int n = 0;
        for (Tracks.Group g : tracks.getGroups()) {
            if (g.getType() != C.TRACK_TYPE_AUDIO) continue;
            for (int i = 0; i < g.length; i++) {
                if (!g.isTrackSupported(i)) continue;
                n++;
                final Tracks.Group gg = g;
                final int ti = i;
                Format f = g.getTrackFormat(i);
                langRow(langAudio, language(f, n) + detail(f), sameTrack(pickA, g, i), () -> {
                    pickA = new Pick(gg, ti);
                    buildLangs();
                });
            }
        }
        if (n == 0) langNote(langAudio, "Une seule piste audio sur ce flux.");
        langRow(langSubs, "Désactivés", pickS == null, () -> {
            pickS = null;
            buildLangs();
        });
        int s = 0;
        for (Tracks.Group g : tracks.getGroups()) {
            if (g.getType() != C.TRACK_TYPE_TEXT) continue;
            for (int i = 0; i < g.length; i++) {
                s++;
                final Tracks.Group gg = g;
                final int ti = i;
                Format tf = g.getTrackFormat(i);
                String extra = subExtra(tf);
                langRow(langSubs, language(tf, s) + extra, sameTrack(pickS, g, i), () -> {
                    pickS = new Pick(gg, ti);
                    buildLangs();
                });
            }
        }
        if (s == 0) langNote(langSubs, "Aucun sous-titre sur ce flux.");
        if (pickS != null) {
            langNote(langSubs, "Décalage : " + delayText());
            LinearLayout two = new LinearLayout(this);
            TextView less = langButton("Plus tôt", false), more = langButton("Plus tard", false);
            less.setOnClickListener(v -> { shiftSubs(-500000); buildLangs(); });
            more.setOnClickListener(v -> { shiftSubs(500000); buildLangs(); });
            LinearLayout.LayoutParams lm = new LinearLayout.LayoutParams(-2, -2);
            lm.rightMargin = dp(10);
            two.addView(less, lm);
            two.addView(more);
            langSubs.addView(two);
        }
    }

    private void applyLangs() {
        if (player != null) {
            TrackSelectionParameters.Builder b = player.getTrackSelectionParameters().buildUpon();
            boolean fr = audioIsFrench();
            if (pickA != null) {
                String lang = pickA.group.getTrackFormat(pickA.track).language;
                fr = lang != null && lang.startsWith("fr");
                b.setTrackTypeDisabled(C.TRACK_TYPE_AUDIO, false)
                        .setOverrideForType(new TrackSelectionOverride(pickA.group.getMediaTrackGroup(), pickA.track));
            }
            if (pickS == null) {
                b.setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true);
            } else {
                b.setTrackTypeDisabled(C.TRACK_TYPE_TEXT, false)
                        .setOverrideForType(new TrackSelectionOverride(pickS.group.getMediaTrackGroup(), pickS.track));
            }
            player.setTrackSelectionParameters(b.build());
            // Même logique que la liste des réglages : le choix devient la préférence (VF, VO ou VO sous-titrée)
            if (pickS == null) modeChosen = fr ? "vf" : "vo";
            else if (!fr) modeChosen = "vostfr";
        }
        closeLangs();
    }

    private void closeLangs() {
        langDlg.setVisibility(View.GONE);
        showControls(true);
    }

    private void zoom(boolean on) {
        zoomed = on;
        resize(on ? AspectRatioFrameLayout.RESIZE_MODE_ZOOM : AspectRatioFrameLayout.RESIZE_MODE_FIT);
        say(on ? "Plein écran rempli" : "Image entière");
        buildPills();
    }

    private void say(String message) {
        hud.setText(message);
        hud.setVisibility(View.VISIBLE);
        handler.removeCallbacks(hudHide);
        handler.postDelayed(hudHide, 1100);
    }

    private static String clock(long ms) {
        long s = Math.max(0, ms / 1000);
        return s >= 3600
                ? String.format(Locale.US, "%d:%02d:%02d", s / 3600, (s / 60) % 60, s % 60)
                : String.format(Locale.US, "%d:%02d", s / 60, s % 60);
    }

    private long vodRetryAt = 0;
    private int liveRetries = 0;

    private static boolean isTransient(PlaybackException e) {
        switch (e.errorCode) {
            case PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_FAILED:
            case PlaybackException.ERROR_CODE_IO_NETWORK_CONNECTION_TIMEOUT:
            case PlaybackException.ERROR_CODE_IO_UNSPECIFIED:
            case PlaybackException.ERROR_CODE_TIMEOUT:
                return true;
            case PlaybackException.ERROR_CODE_IO_BAD_HTTP_STATUS:
                Throwable c = e.getCause();
                return c instanceof HttpDataSource.InvalidResponseCodeException
                        && ((HttpDataSource.InvalidResponseCodeException) c).responseCode >= 500;
            default:
                return false;
        }
    }

    private void reconnectVod() {
        if (player == null) return;
        int at = player.getCurrentMediaItemIndex();
        long pos = Math.max(0, player.getCurrentPosition());
        player.seekTo(at, pos);
        player.prepare();
        player.play();
    }

    private void toggle() {
        if (player == null) return;
        if (!live && player.getPlayerError() != null) {
            vodRetryAt = System.currentTimeMillis();
            reconnectVod();
            refresh();
            return;
        }
        if (player.isPlaying() || player.getPlayWhenReady()) player.pause(); else player.play();
        refresh();
    }

    private void scrubLiveStart() {
        if (liveScrub || player == null || live) return;
        liveScrub = true;
        liveBusy = false;
        liveTarget = -1;
        liveOrigin = player.getCurrentPosition();
        liveWasPlaying = player.getPlayWhenReady();
        player.setPlayWhenReady(false);
        if (player instanceof ExoPlayer) ((ExoPlayer) player).setSeekParameters(androidx.media3.exoplayer.SeekParameters.CLOSEST_SYNC);
    }

    private void scrubLiveTo(long pos) {
        if (!liveScrub || player == null) return;
        liveTarget = pos;
        if (!liveBusy) pumpLive();
    }

    private void pumpLive() {
        if (!liveScrub || player == null || liveTarget < 0) return;
        long t = liveTarget;
        liveTarget = -1;
        liveBusy = true;
        player.seekTo(t);
        handler.removeCallbacks(liveFree);
        handler.postDelayed(liveFree, 260); // filet de sécurité : l'image affichée relance aussitôt (onRenderedFirstFrame)
    }

    /** Fin du déplacement : position exacte validée (commit) ou retour au point de départ, puis la lecture reprend comme avant. */
    private void scrubLiveEnd(boolean commit, long pos) {
        if (!liveScrub) return;
        liveScrub = false;
        liveBusy = false;
        liveTarget = -1;
        handler.removeCallbacks(liveFree);
        if (player == null) return;
        if (player instanceof ExoPlayer) ((ExoPlayer) player).setSeekParameters(androidx.media3.exoplayer.SeekParameters.EXACT);
        player.seekTo(commit ? pos : liveOrigin);
        player.setPlayWhenReady(liveWasPlaying);
    }

    /** Télécommande : gauche / droite déplacent la position visée (de plus en plus vite en maintenant) ; elle est validée après 1 s ou par OK. */
    private void tvScrubBy(int dir, int repeat) {
        if (player == null || live) return;
        long dur = player.getDuration();
        if (dur == C.TIME_UNSET || dur <= 0) return;
        if (!tvScrub) {
            tvScrub = true;
            scrubPos = player.getCurrentPosition();
            bar.big = true;
            frameShown = -1;
            frameFrom = scrubPos;
            scrubLiveStart();
            if (previewImg != null) previewImg.setVisibility(View.GONE);
        }
        // Un appui : 10 s. Touche maintenue : la vitesse monte avec la durée (30 s par seconde, puis de plus en plus vite en continu ; plafond : la vidéo entière en 8 s au plus), quelle que soit la cadence de répétition de la télécommande.
        long nowMs = android.os.SystemClock.uptimeMillis();
        if (repeat == 0 || nowMs - holdLast > 600) holdStart = nowMs;
        long step;
        if (repeat == 0) step = 10000L;
        else {
            long held = nowMs - holdStart;
            double cap = Math.max(60.0, Math.min(1800.0, dur / 8000.0));
            long rate = Math.round(Math.min(cap, 30.0 * Math.pow(2.0, (held - 450) / 833.0)));
            step = rate * Math.max(20, Math.min(150, nowMs - holdLast));
        }
        holdLast = nowMs;
        // La sélection est sur lecture / pause pendant le déplacement : OK valide, gauche et droite continuent.
        View f0 = root.findFocus();
        if (tvVod && playIcon != null && playIcon.isFocusable() && (f0 == null || !isCtl(f0))) playIcon.post(() -> { if (tvScrub) playIcon.requestFocus(); });
        scrubPos = Math.max(0, Math.min(Math.max(0, dur - 1000), scrubPos + dir * step));
        controls = true;
        top.setVisibility(View.VISIBLE);
        bottom.setVisibility(View.VISIBLE);
        handler.removeCallbacks(autoHide);
        handler.removeCallbacks(scrubCommit);
        scrubWait = 0;
        handler.postDelayed(scrubCommit, 800);
        bar.frac = scrubPos / (float) dur;
        bar.invalidate();
        long d = scrubPos - player.getCurrentPosition();
        if (tvVod) {
            timeView.setText(clock(scrubPos));
            durView.setText(clock(dur - scrubPos));
        } else timeView.setText(timeText(scrubPos, dur) + "   (" + (d < 0 ? "−" : "+") + clock(Math.abs(d)) + ")");
        // Aperçus d'images actifs : l'image du film suit la barre et la vidéo attend la validation (rien à décoder pendant le déplacement). Sinon la vidéo suit elle-même.
        requestFrame();
        if (framesOff) scrubLiveTo(scrubPos);
        placePreview();
    }

    /** Vignette et heure au-dessus de la barre, à l'aplomb de la position visée. */
    private void placePreview() {
        if (previewBox == null) return;
        previewTime.setText(clock(scrubPos));
        int w = root.getWidth();
        int bw = bar.getWidth() > 0 ? bar.getWidth() : w - dp(56);
        int bl = dp(28);
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) previewBox.getLayoutParams();
        if ((tvVod || phone) && bar.getWidth() > 0) {
            int[] at = new int[2];
            bar.getLocationOnScreen(at);
            bl = at[0];
            if (phone) {
                int[] top0 = new int[2];
                root.getLocationOnScreen(top0);
                lp.bottomMargin = Math.max(0, root.getHeight() - (at[1] - top0[1]) + dp(8));
            }
        }
        int x = bl + (int) (bar.frac * bw) - dp(108);
        lp.leftMargin = Math.max(dp(16), Math.min(w - dp(232), x));
        previewBox.setLayoutParams(lp);
        previewBox.setVisibility(View.VISIBLE);
    }

    /** Fin du déplacement au doigt : la vignette disparaît et plus aucune image n'est demandée. */
    private void hidePreview() {
        if (frames != null) frames.pause();
        if (previewBox != null) previewBox.setVisibility(View.GONE);
    }

    private void endScrub(boolean commit) {
        if (!tvScrub) return;
        handler.removeCallbacks(scrubCommit);
        tvScrub = false;
        bar.big = bar.isFocused();
        hidePreview();
        scrubLiveEnd(commit, scrubPos);
        showControls(true);
    }

    /** Adresse du film en cours si l'on peut en tirer des images, sinon null. */
    private String frameUri() {
        if (framesOff || live || player == null) return null;
        MediaItem item = player.getCurrentMediaItem();
        long dur = player.getDuration();
        if (item == null || item.localConfiguration == null || dur == C.TIME_UNSET || dur <= 0) return null;
        String u = item.localConfiguration.uri.toString(), low = u.toLowerCase(Locale.ROOT);
        if (!(low.startsWith("http://") || low.startsWith("https://")) || low.contains(".m3u8")) {
            framesOff = true;
            previewImg.setVisibility(View.GONE);
            return null;
        }
        if (frames == null) frames = new Frames(Math.min(480, dp(216)), new Frames.Listener() {
            @Override
            public void onFrame() { showFrame(); }

            @Override
            public void onFail(Throwable t) {
                framesOff = true;
                previewImg.setVisibility(View.GONE);
                Toast.makeText(PlayerActivity.this, "Aperçus d'images indisponibles pour cette vidéo (" + t.getClass().getSimpleName() + ")", Toast.LENGTH_LONG).show();
                if (tvScrub || mode == 4) scrubLiveTo(scrubPos);
                if (mode == 4 && previewBox != null) previewBox.setVisibility(View.GONE);
            }
        });
        if (frames.film(u, dur)) {
            frameGrab = frameShown = -1;
            if (getSharedPreferences("potimarron", MODE_PRIVATE).getBoolean(lightKey(), false) || android.util.Log.isLoggable("FluxLeger", android.util.Log.DEBUG)) frames.light(); // (propriété : banc d'essai)
        }
        return u;
    }

    /** Image du film à la position visée : aussitôt si elle est en mémoire, sinon demandée. */
    private void requestFrame() {
        if (frameUri() == null) return;
        int s = frames.clamp(scrubPos);
        if (scrubPos != frameFrom) frameDir = scrubPos > frameFrom ? 1 : -1;
        frameFrom = scrubPos;
        android.util.Log.i("FluxFrame", "demande " + scrubPos / 1000);
        frames.aim(s, frameDir, getIntent().getStringExtra("userAgent"));
        showFrame();
    }

    /** La case visée si elle est là ; sinon la plus proche (ou la dernière montrée), assombrie, le temps que la bonne arrive. */
    private void showFrame() {
        if (frames == null || framesOff || previewImg == null || !(tvScrub || mode == 4)) return;
        int s = frames.clamp(scrubPos), n = frames.near(s);
        if (n >= 0 && Math.abs(n - s) <= 3) previewImg.clearColorFilter(); else previewImg.setColorFilter(0x59000000);
        if (n < 0 || n == frameShown) return;
        Bitmap b = frames.image(n);
        if (b == null) return;
        frameShown = n;
        previewImg.setImageBitmap(b);
        previewImg.setVisibility(View.VISIBLE);
        if (n != s) return;
        android.util.Log.i("FluxFrame", "affichée " + n * Frames.STEP / 1000);
        // Télécommande : l'image est là, on la laisse voir un instant avant de valider la position.
        if (tvScrub) {
            handler.removeCallbacks(scrubCommit);
            handler.postDelayed(scrubCommit, Math.max(500, holdLast + 800 - android.os.SystemClock.uptimeMillis()));
        }
    }

    private String lightKey() {
        androidx.media3.common.Format f = player instanceof ExoPlayer ? ((ExoPlayer) player).getVideoFormat() : null;
        return f != null && f.height > 1088 ? "apercuLeger4k" : "apercuLeger";
    }

    /** Préparer les aperçus fait perdre des images à la lecture (puce trop juste) : sur cet appareil et pour cette taille de vidéo, ils ne seront plus décodés que pendant l'avance. */
    private void watchDrops() {
        androidx.media3.exoplayer.DecoderCounters c = ((ExoPlayer) player).getVideoDecoderCounters();
        if (c == null) return;
        c.ensureUpdated();
        int lost = Math.max(0, c.droppedBufferCount - dropSeen);
        dropSeen = c.droppedBufferCount;
        if (frames.filling()) {
            tickFill++;
            dropFill += lost;
            if (tickFill > 2 && dropFill > 8 && dropFill > tickFill * (dropCalm * 2 + 0.5f) && frames.light()) {
                android.util.Log.i("FluxFrame", "mode léger : " + dropFill + " images perdues en " + tickFill * 500 + " ms, sinon " + dropCalm);
                getSharedPreferences("potimarron", MODE_PRIVATE).edit().putBoolean(lightKey(), true).apply();
            }
        } else {
            if (tickFill > 0) android.util.Log.i("FluxFrame", "passage : " + dropFill + " images perdues en " + tickFill * 500 + " ms, sinon " + dropCalm);
            tickFill = dropFill = 0;
            dropCalm = dropCalm * 0.8f + lost * 0.2f;
        }
    }

    /** Pendant la lecture : l'image à l'écran est gardée toutes les 10 s (revenir en arrière ne demande alors rien au serveur), et les suivantes sont préparées quand la vidéo a de l'avance. */
    private void keepFrame() {
        if (framesOff || live || liveScrub || !(player instanceof ExoPlayer) || !player.isPlaying()) return;
        String u = frameUri();
        if (u == null) return;
        watchDrops();
        // Abonnement à une seule connexion : rien n'est demandé pendant la lecture.
        if (player.getTotalBufferedDuration() < 10000) { if (frames.filling()) frames.pause(); }
        else if (player.getTotalBufferedDuration() > 15000 && getIntent().getIntExtra("conns", 0) != 1) frames.fill(Frames.slot(player.getCurrentPosition()), getIntent().getStringExtra("userAgent"));
        long pos = player.getCurrentPosition();
        int s = Frames.slot(pos);
        if (android.os.Build.VERSION.SDK_INT < 24 || s == frameGrab || Math.abs(pos - s * Frames.STEP) > 1500 || frames.has(s) || view == null || !(view.getVideoSurfaceView() instanceof android.view.SurfaceView)) return;
        android.view.SurfaceView sv = (android.view.SurfaceView) view.getVideoSurfaceView();
        androidx.media3.common.Format f = ((ExoPlayer) player).getVideoFormat();
        if (sv.getWidth() <= 0 || sv.getHeight() <= 0 || !sv.getHolder().getSurface().isValid() || f == null || androidx.media3.common.ColorInfo.isTransferHdr(f.colorInfo)) return;
        frameGrab = s;
        int w = Math.min(480, dp(216));
        try {
            Bitmap b = Bitmap.createBitmap(w, Math.max(1, sv.getHeight() * w / sv.getWidth()), Bitmap.Config.ARGB_8888);
            android.view.PixelCopy.request(sv, b, r -> { if (r == android.view.PixelCopy.SUCCESS && frames != null) frames.keep(u, s, b); }, handler);
        } catch (IllegalArgumentException ignored) {
            // Surface disparue entre-temps.
        }
    }

    /** Direct rembobinable (HLS avec fenêtre de lecture) : de combien on est en retard sur le direct, en ms ; -1 si le flux ne se rembobine pas. */
    private long liveLag() {
        if (player == null || !live || player.getCurrentTimeline().isEmpty()) return -1;
        Timeline.Window w = player.getCurrentTimeline().getWindow(player.getCurrentMediaItemIndex(), new Timeline.Window());
        if (!w.isLive() || !w.isSeekable) return -1;
        return Math.max(0, w.getDefaultPositionMs() - player.getCurrentPosition());
    }

    private boolean behindLive() {
        return liveLag() > 4000;
    }

    private void goLive() {
        if (player == null) return;
        player.seekToDefaultPosition();
        player.play();
        refresh();
    }

    private void liveSkip(long ms) {
        if (player == null) return;
        if (liveLag() < 0) {
            Toast.makeText(this, "Cette chaîne ne permet pas de revenir en arrière", Toast.LENGTH_SHORT).show();
            return;
        }
        Timeline.Window w = player.getCurrentTimeline().getWindow(player.getCurrentMediaItemIndex(), new Timeline.Window());
        long target = Math.max(0, Math.min(w.getDefaultPositionMs(), player.getCurrentPosition() + ms));
        player.seekTo(target);
        bubble(ms);
        refresh();
    }

    private void skip(long ms) {
        if (live) { liveSkip(ms); return; }
        if (player == null) return;
        long dur = player.getDuration();
        long target = Math.max(0, player.getCurrentPosition() + ms);
        if (dur != C.TIME_UNSET) target = Math.min(target, Math.max(0, dur - 1000));
        player.seekTo(target);
        bubble(ms);
        refresh();
    }

    private void bubble(long ms) {
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) seekBubble.getLayoutParams();
        lp.gravity = Gravity.CENTER_VERTICAL | (ms < 0 ? Gravity.START : Gravity.END);
        lp.leftMargin = root.getWidth() / 9;
        lp.rightMargin = root.getWidth() / 9;
        seekBubble.setLayoutParams(lp);
        seekBubble.setText((ms < 0 ? "−" : "+") + Math.abs(ms / 1000) + " s");
        seekBubble.setVisibility(View.VISIBLE);
        handler.removeCallbacks(bubbleHide);
        handler.postDelayed(bubbleHide, 650);
    }

    private void showControls(boolean show) {
        // Verrouillé, ou panneau ouvert par-dessus : les commandes ne reviennent pas d'elles-mêmes prendre la sélection.
        if (show && (locked || panel.getVisibility() == View.VISIBLE)) return;
        boolean wasShown = controls;
        controls = show;
        int v = show ? View.VISIBLE : View.GONE;
        top.setVisibility(v);
        bottom.setVisibility(v);
        if (phone) centerRow.setVisibility(v);
        if (lum != null) lum.setVisibility(v);
        handler.removeCallbacks(autoHide);
        if (!show) tvNav = false;
        if (show) {
            // Télécommande : à chaque réapparition des commandes, la sélection revient sur lecture / pause (et non sur retour).
            if (!wasShown && !phone && playIcon != null && playIcon.isFocusable()) playIcon.requestFocus();
            refresh();
            handler.postDelayed(autoHide, tvNav ? 6000 : 3500); // direct : boutons parcourus, on laisse le temps de choisir
        }
    }

    private static void setIfChanged(TextView t, CharSequence s) {
        if (!android.text.TextUtils.equals(s, t.getText())) t.setText(s);
    }

    private static CharSequence badgeText(boolean behind) {
        if (behind) return "Revenir au direct";
        android.text.SpannableString t = new android.text.SpannableString("●  En direct");
        t.setSpan(new android.text.style.ForegroundColorSpan(RED), 0, 1, 0);
        return t;
    }

    /** Programme en cours de la chaîne n° i de la liste : { début, fin (ms), titre }, ou null s'il est inconnu ou terminé. */
    private Object[] programme(int i) {
        String raw = i >= 0 && i < progs.length && progs[i] != null ? progs[i] : "";
        String[] f = raw.split("\\|", 3);
        if (f.length < 3 || f[2].isEmpty()) return null;
        try {
            long a = Long.parseLong(f[0]) * 1000L, b = Long.parseLong(f[1]) * 1000L, now = System.currentTimeMillis();
            return b > a && now >= a && now < b ? new Object[] {a, b, f[2]} : null;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** Programme reçu de l'application pendant la lecture (n° dans la liste). */
    static void setProgramme(int i, String value) {
        PlayerActivity a = showing.get();
        if (a == null) return;
        a.runOnUiThread(() -> {
            if (i < 0 || i >= a.progs.length || value == null) return;
            a.progs[i] = value;
            if (a.player != null && a.live) a.refresh();
        });
    }

    /** Direct : programme en cours sous le nom de la chaîne ; sur télévision, la barre va de son début à sa fin. */
    private void liveInfo() {
        int ix = player.getCurrentMediaItemIndex();
        Object[] p = programme(ix);
        long now = System.currentTimeMillis();
        if (ix != progAskCh) { progAskCh = ix; progAskAt = now + 700; } // on s'arrête sur la chaîne avant de demander : pas un appel par chaîne survolée
        if (p == null && progAskAt > 0 && now >= progAskAt) {
            progAskAt = now + 300000;
            NativePlayerPlugin.wantProgramme(ix);
        }
        String name = p == null ? "" : (String) p[2];
        setIfChanged(epiView, name);
        epiView.setVisibility(name.isEmpty() ? View.GONE : View.VISIBLE);
        if (phone) return;
        long lag = Math.max(0, liveLag());
        timeView.setVisibility(p == null ? View.GONE : View.VISIBLE);
        durView.setVisibility(p == null ? View.GONE : View.VISIBLE);
        if (p == null) { // sans programme : la barre est au bout, elle ne recule qu'avec le retard sur le direct
            bar.buffered = 1f;
            bar.frac = Math.max(0f, 1f - lag / 300000f);
        } else {
            long a = (Long) p[0], b = (Long) p[1];
            java.text.SimpleDateFormat hm = new java.text.SimpleDateFormat("HH:mm", Locale.FRANCE);
            setIfChanged(timeView, hm.format(new java.util.Date(a)));
            setIfChanged(durView, hm.format(new java.util.Date(b)));
            bar.buffered = (now - a) / (float) (b - a);
            bar.frac = Math.max(0f, (now - lag - a) / (float) (b - a));
        }
        bar.invalidate();
    }

    private void refresh() {
        if (player == null) return;
        boolean playing = player.getPlayWhenReady();
        playIcon.set(playing ? Icon.PAUSE : Icon.PLAY);
        prevIcon.setAlpha((live ? total > 1 : player.hasPreviousMediaItem()) ? 1f : 0.35f);
        nextIcon.setAlpha((live ? total > 1 : player.hasNextMediaItem()) ? 1f : 0.35f);
        boolean loading = player.getPlaybackState() == Player.STATE_BUFFERING && !liveScrub;
        spinner.setVisibility(loading ? View.VISIBLE : View.GONE);
        CharSequence title = player.getMediaMetadata().title;
        if (live) liveInfo();
        if (tvVod) {
            int ix = player.getCurrentMediaItemIndex();
            String hd = heads != null && ix < heads.length && heads[ix] != null ? heads[ix] : "";
            String ep = epis != null && ix < epis.length && epis[ix] != null ? epis[ix] : "";
            setIfChanged(titleView, !hd.isEmpty() ? hd : (title != null ? title.toString() : ""));
            setIfChanged(epiView, ep);
            epiView.setVisibility(ep.isEmpty() ? View.GONE : View.VISIBLE);
            if (topNext != null) topNext.setAlpha(player.hasNextMediaItem() ? 1f : 0.35f);
        } else if (title != null) titleView.setText(title);
        if (!live && mode != 4 && !tvScrub) {
            long dur = player.getDuration();
            long pos = player.getCurrentPosition();
            if (tvVod) {
                timeView.setText(clock(pos));
                durView.setText(dur == C.TIME_UNSET || dur <= 0 ? "" : clock(dur - pos));
            } else timeView.setText(timeText(pos, dur));
            bar.frac = dur == C.TIME_UNSET || dur <= 0 ? 0 : Math.min(1f, pos / (float) dur);
            bar.buffered = dur == C.TIME_UNSET || dur <= 0 ? 0 : Math.min(1f, player.getBufferedPosition() / (float) dur);
            bar.invalidate();
        }
        if (live) {
            long lag = liveLag();
            boolean behind = lag > 4000;
            setIfChanged(liveBadge, badgeText(behind));
            if (tvLive && liveBadge.isFocusable() != behind) {
                boolean had = liveBadge.isFocused();
                if (behind) TvMode.focus(liveBadge); else liveBadge.setFocusable(false);
                if (had && !behind) playIcon.requestFocus();
            }
            if (liveRew != null) liveRew.setVisibility(lag >= 0 ? View.VISIBLE : View.INVISIBLE);
            if (liveFwd != null) liveFwd.setVisibility(behind ? View.VISIBLE : View.INVISIBLE);
        }
        if (!phone && controls) buildPills();
        updateNext();
        updateIntro();
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        overridePendingTransition(0, 0); // le lecteur remplace l'écran de chargement sans animation de fenêtre
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        live = getIntent().getBooleanExtra("live", false);
        phone = !isTv();
        index = saved != null ? saved.getInt("index") : getIntent().getIntExtra("index", 0);
        position = saved != null ? saved.getLong("position") : (long) (getIntent().getDoubleExtra("position", 0) * 1000);
        showing = new java.lang.ref.WeakReference<>(this);
        buildUi();
        TvMode.frame(this);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), root);
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
        // Les barres système réapparues (geste, retour d'une fenêtre) sont masquées de nouveau.
        getWindow().getDecorView().setOnSystemUiVisibilityChangeListener(vis -> handler.postDelayed(() -> bars.hide(WindowInsetsCompat.Type.systemBars()), 1800));
        showControls(true);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus && root != null) WindowCompat.getInsetsController(getWindow(), root).hide(WindowInsetsCompat.Type.systemBars());
    }

    /** Le même lecteur pour le plein écran et pour la vignette de la page Chaînes (MiniPlayer) : l'un reprend l'autre sans recharger. */
    static ExoPlayer createExo(Context app, boolean live, String agent, int buffer) {
        return createExo(app, live, http(agent), buffer);
    }

    static DefaultHttpDataSource.Factory http(String agent) {
        // Délais plus larges que les 8 s par défaut : les serveurs IPTV répondent parfois lentement, surtout au changement de chaîne.
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory().setAllowCrossProtocolRedirects(true)
                .setConnectTimeoutMs(15000).setReadTimeoutMs(15000);
        if (agent != null) http.setUserAgent(agent);
        return http;
    }

    static DefaultMediaSourceFactory sources(Context app, DataSource.Factory source, int tries) {
        return new DefaultMediaSourceFactory(app, new DefaultExtractorsFactory()
                // Flux MPEG-TS des fournisseurs IPTV : démarrage et reprise plus tolérants.
                .setTsExtractorFlags(DefaultTsPayloadReaderFactory.FLAG_ALLOW_NON_IDR_KEYFRAMES | DefaultTsPayloadReaderFactory.FLAG_DETECT_ACCESS_UNITS))
                .setDataSourceFactory(source)
                .setLoadErrorHandlingPolicy(new DefaultLoadErrorHandlingPolicy(tries));
    }

    private static ExoPlayer createExo(Context app, boolean live, DataSource.Factory source, int buffer) {
        // Décodeur FFmpeg en secours pour les sons que l'appareil ne sait pas lire (AC3, E-AC3, DTS…).
        DefaultRenderersFactory renderers = new DefaultRenderersFactory(app) {
            @Override
            protected void buildTextRenderers(Context context, TextOutput output, Looper looper, int mode, ArrayList<Renderer> out) {
                int first = out.size();
                super.buildTextRenderers(context, output, looper, mode, out);
                for (int i = first; i < out.size(); i++) out.set(i, delayed(out.get(i)));
            }
        }
                .setExtensionRendererMode(DefaultRenderersFactory.EXTENSION_RENDERER_MODE_ON)
                .setEnableDecoderFallback(true);
        return new ExoPlayer.Builder(app, renderers)
                .setAudioAttributes(AudioAttributes.DEFAULT, true)
                .setHandleAudioBecomingNoisy(true)
                // En direct : tampon plus grand (jusqu'à ~3 min, plafonné à 48 Mo) pour que la pause garde ce qui passe, et 60 s déjà vues gardées pour reculer sans recharger.
                .setLoadControl(new DefaultLoadControl.Builder().setBufferDurationsMs(buffer, live ? 180000 : buffer * 2, 2500, 5000)
                        .setTargetBufferBytes(live ? 48 * 1024 * 1024 : C.LENGTH_UNSET)
                        .setBackBuffer(live ? 60000 : 20000, true).build()) // films : 20 s déjà vues gardées en mémoire, un petit retour en arrière est instantané
                // Segments HLS : 6 essais (au lieu de 3) avant d'abandonner, pour traverser un petit trou du serveur.
                .setMediaSourceFactory(sources(app, source, 6))
                .setSeekBackIncrementMs(10000)
                .setSeekForwardIncrementMs(10000)
                .build();
    }

    @Override
    protected void onStart() {
        super.onStart();
        startedAt = android.os.SystemClock.uptimeMillis();
        Ahead.stop(); // la connexion revient au lecteur
        String agent = getIntent().getStringExtra("userAgent");
        int buffer = Math.max(10, getIntent().getIntExtra("buffer", 30));
        // Lancé en secours de l'autre moteur : une erreur s'affiche au lieu de repartir dans l'autre sens.
        noFallback = getIntent().getBooleanExtra("fallback", false);
        everReady = false;
        String[] urls = getIntent().getStringArrayExtra("urls");
        int at = Math.max(0, Math.min(index, urls.length - 1));
        // Chaîne déjà en cours dans la vignette de la page Chaînes : le même lecteur continue ici, sans nouvelle connexion.
        ExoPlayer mini = live && !vlcEngine() ? MiniPlayer.take(urls[at]) : null;
        if (mini == null) MiniPlayer.stop();
        if (vlcEngine()) {
            try {
                vlc = new VlcPlayer(this, vlcVideo, VlcPlayer.options(live, buffer, getIntent().getStringExtra("subSize"),
                        getIntent().getStringExtra("subColor"), getIntent().getStringExtra("subBg"), getIntent().getStringExtra("subFont"),
                        getIntent().getBooleanExtra("subBold", false), getIntent().getStringExtra("subPos")), agent, live,
                        !getIntent().getBooleanExtra("autoNext", true));
            } catch (Throwable e) {
                if (!noFallback) failed = true;
                else Toast.makeText(this, "Le moteur VLC ne démarre pas sur cet appareil", Toast.LENGTH_LONG).show();
                finish();
                return;
            }
            player = vlc;
            vlc.setSubtitleDelay(subDelayUs);
        } else {
            player = mini != null ? mini : createExo(getApplicationContext(), live, live ? http(agent) : Ahead.reading(getApplicationContext(), urls, http(agent)), buffer * 1000);
        }
        int maxQuality = getIntent().getIntExtra("maxQuality", 0);
        if (maxQuality > 0) {
            player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                    .setMaxVideoSize(Integer.MAX_VALUE, maxQuality).build());
        }
        String aspect = getIntent().getStringExtra("aspect");
        zoomed = "cover".equals(aspect);
        resize(zoomed ? AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                : "fill".equals(aspect) ? AspectRatioFrameLayout.RESIZE_MODE_FILL : AspectRatioFrameLayout.RESIZE_MODE_FIT);
        String[] titles = getIntent().getStringArrayExtra("titles");
        alts = getIntent().getStringArrayExtra("alts");
        variantData = getIntent().getStringArrayExtra("variants");
        variantObj = new JSONObject[urls.length];
        variantCur = new int[urls.length];
        for (int i = 0; i < urls.length; i++) {
            JSONObject vo = variantsAt(i);
            if (vo != null) variantCur[i] = vo.optInt("cur", 0);
        }
        String ol = getIntent().getStringExtra("origLang");
        origLang = ol == null ? "" : ol;
        String am = getIntent().getStringExtra("audioMode");
        audioMode = am == null ? "auto" : am;
        List<MediaItem> items = new ArrayList<>();
        for (int i = 0; i < urls.length; i++) {
            String title = titles != null && i < titles.length ? titles[i] : "";
            items.add(new MediaItem.Builder().setUri(urls[i])
                    .setMediaMetadata(new MediaMetadata.Builder().setTitle(title).build()).build());
        }
        applyLanguagePrefs();
        thumbsOn = getIntent().getBooleanExtra("thumbs", false);
        framesOff = !thumbsOn;
        autoNextOn = getIntent().getBooleanExtra("autoNext", true);
        introLen = learnedIl > 0 ? learnedIl : getIntent().getIntExtra("skipIl", 0);
        introStart = learnedIs >= 0 ? learnedIs : getIntent().getIntExtra("skipIs", -1);
        base = getIntent().getIntExtra("base", 0);
        total = Math.max(base + urls.length, getIntent().getIntExtra("total", 0));
        if (curChannel < 0) lastChannel = getIntent().getIntExtra("last", -1);
        creditsLead = getIntent().getIntExtra("skipCr", 0);
        try {
            String mr = getIntent().getStringExtra("marks");
            String[] rows = mr == null || mr.isEmpty() ? new String[0] : mr.split("\\|");
            marks = new double[rows.length][];
            for (int r = 0; r < rows.length; r++) {
                String[] f = rows[r].split(":");
                marks[r] = new double[] {-1, -1, -1, -1, -1};
                for (int k = 0; k < 5 && k < f.length; k++) marks[r][k] = Double.parseDouble(f[k]);
            }
        } catch (RuntimeException e) { marks = new double[0][]; }
        if (player instanceof ExoPlayer) ((ExoPlayer) player).setPauseAtEndOfMediaItems(!autoNextOn);
        player.addListener(events = new Player.Listener() {
            @Override
            public void onPlayerError(PlaybackException error) {
                Ahead.forget();
                // Pause ou retard plus longs que la fenêtre du direct : on reprend au direct.
                if (live && error.errorCode == PlaybackException.ERROR_CODE_BEHIND_LIVE_WINDOW) {
                    player.seekToDefaultPosition();
                    player.prepare();
                    return;
                }
                // Direct : coupure réseau, délai dépassé ou erreur serveur passagère : on réessaie (1 s, 2 s… 5 essais) avant de changer de format.
                if (live && liveRetries < 5 && isTransient(error)) {
                    liveRetries++;
                    handler.postDelayed(() -> {
                        if (player == null) return;
                        player.seekToDefaultPosition();
                        player.prepare();
                        player.play();
                    }, 1000L * liveRetries);
                    return;
                }
                if (swapToAlt()) return;
                // Film ou série restés longtemps en pause : le serveur a coupé la connexion. On se reconnecte à la même position (une fois toutes les 20 s).
                if (!live && System.currentTimeMillis() - vodRetryAt > 20000) {
                    vodRetryAt = System.currentTimeMillis();
                    reconnectVod();
                    return;
                }
                if (!noFallback) { failed = true; finish(); return; }
                String message = vlc != null ? "Flux indisponible" : "Flux indisponible (" + error.getErrorCodeName() + ")";
                Throwable cause = error.getCause();
                if (cause instanceof HttpDataSource.InvalidResponseCodeException) {
                    message = "Le serveur refuse la lecture (HTTP " + ((HttpDataSource.InvalidResponseCodeException) cause).responseCode + ")";
                }
                Toast.makeText(PlayerActivity.this, message, Toast.LENGTH_LONG).show();
                showControls(true);
            }

            @Override
            public void onCues(CueGroup cueGroup) {
                // Texte : position par défaut (bas, centré). Images (sous-titres PGS/DVB) : telles quelles, leur place est dans l'image.
                List<Cue> fixed = new ArrayList<>();
                for (Cue c : cueGroup.cues) {
                    if (c.bitmap != null || c.text == null) fixed.add(c);
                    else fixed.add(new Cue.Builder().setText(c.text).setTextAlignment(android.text.Layout.Alignment.ALIGN_CENTER).build());
                }
                subs.setCues(fixed);
            }

            @Override
            public void onPlaybackStateChanged(int state) {
                refresh();
                if (state == Player.STATE_READY) {
                    liveRetries = 0;
                    everReady = true;
                }
                if (state == Player.STATE_ENDED && !live && !player.hasNextMediaItem() && !isFinishing()) { ended = true; finish(); }
                if (liveScrub && state == Player.STATE_READY) {
                    liveBusy = false;
                    pumpLive();
                }
            }

            @Override
            public void onRenderedFirstFrame() {
                if (startedAt > 0) { android.util.Log.i("FluxStart", "première image en " + (android.os.SystemClock.uptimeMillis() - startedAt) + " ms"); startedAt = 0; }
                if (liveScrub) {
                    handler.removeCallbacks(liveFree);
                    liveBusy = false;
                    pumpLive();
                }
            }

            @Override
            public void onIsPlayingChanged(boolean playing) {
                showControls(controls || !playing);
            }

            @Override
            public void onTracksChanged(Tracks tracks) {
                if (panel.getVisibility() == View.VISIBLE) buildPanel();
                rankSubtitles();
                buildPills();
            }

            // Juste après « Passer l'intro », les déplacements à la main corrigent la durée apprise pour la série.
            @Override
            public void onPositionDiscontinuity(Player.PositionInfo oldPos, Player.PositionInfo newPos, int reason) {
                if (reason != Player.DISCONTINUITY_REASON_SEEK || introAt == 0) return;
                if (introOwn) { introOwn = false; return; }
                if (System.currentTimeMillis() - introAt > 12000) return;
                introAt = System.currentTimeMillis();
                introCur += (newPos.positionMs - oldPos.positionMs) / 1000.0;
                learnedIl = introLen = clampInt(Math.round(introCur), 10, 240);
            }

            @Override
            public void onMediaItemTransition(MediaItem item, int reason) {
                nextShownAt = -1;
                introAt = 0;
                int ch = base + player.getCurrentMediaItemIndex();
                if (live && ch != curChannel) {
                    if (curChannel >= 0) lastChannel = curChannel;
                    curChannel = ch;
                }
                subRanked = false;
                nextCard.setVisibility(View.GONE);
                refresh();
                watchStart();
                if (live) showControls(true);
            }
        });
        if (view != null) view.setPlayer(player);
        if (mini != null) {
            // La chaîne en cours garde son flux ; les autres sont ajoutées autour d'elle.
            MediaItem now = mini.getCurrentMediaItem();
            if (now != null && now.localConfiguration != null) {
                if (!now.localConfiguration.uri.toString().equals(urls[at])) retried.add(at); // déjà sur l'adresse de secours
                mini.replaceMediaItem(0, new MediaItem.Builder().setUri(now.localConfiguration.uri).setMediaMetadata(items.get(at).mediaMetadata).build());
            }
            mini.addMediaItems(items.subList(at + 1, items.size()));
            mini.addMediaItems(0, items.subList(0, at));
            curChannel = base + at;
            everReady = mini.getPlaybackState() == Player.STATE_READY;
            refresh();
        } else {
            player.setMediaItems(items, at, live ? C.TIME_UNSET : position);
            player.prepare();
        }
        player.play();
        watchStart();
        // Film ou série (nouveau ou repris) : rien n'a démarré après 25 s → l'autre moteur prend le relais.
        if (!live && !noFallback) handler.postDelayed(() -> {
            if (player != null && !isFinishing() && !everReady) { failed = true; finish(); }
        }, 25000);
        handler.post(tick);
    }

    /** Direct : bascule une fois la même chaîne sur son adresse de secours (HLS ↔ MPEG-TS). */
    private boolean swapToAlt() {
        if (player == null || !live || alts == null) return false;
        int at = player.getCurrentMediaItemIndex();
        if (at >= alts.length || alts[at] == null || alts[at].isEmpty() || !retried.add(at)) return false;
        MediaItem old = player.getCurrentMediaItem();
        if (old == null) return false;
        player.replaceMediaItem(at, new MediaItem.Builder().setUri(alts[at]).setMediaMetadata(old.mediaMetadata).build());
        player.seekToDefaultPosition(at);
        player.prepare();
        player.play();
        return true;
    }

    /** Un direct qui n'a pas démarré après 12 s passe sur l'adresse de secours. */
    private void watchStart() {
        final int at = player == null ? -1 : player.getCurrentMediaItemIndex();
        handler.postDelayed(() -> {
            if (player != null && live && player.getCurrentMediaItemIndex() == at && player.getPlaybackState() != Player.STATE_READY) swapToAlt();
        }, 12000);
    }

    private Player.Listener events;
    private boolean handed; // le lecteur continue dans la vignette de la page Chaînes : ne pas le libérer
    private long zapAt;
    private int keyRep; // répétitions de la touche en cours (0 : appui neuf)

    private boolean channel(boolean previous, boolean down) {
        // Touche maintenue : une chaîne au plus toutes les 0,4 s.
        long nowMs = android.os.SystemClock.uptimeMillis();
        if (down && keyRep > 0 && nowMs - zapAt < 400) return true;
        if (down) zapAt = nowMs;
        if (down) goChannel((base + player.getCurrentMediaItemIndex() + (previous ? total - 1 : 1)) % total);
        return true;
    }

    /** Chaîne n° n (à partir de 0) de la liste complète ; hors de la fenêtre reçue, le lecteur se ferme et l'application le rouvre dessus. */
    private void goChannel(int n) {
        if (player == null || isFinishing() || n < 0 || n >= total || n == base + player.getCurrentMediaItemIndex()) return;
        int at = n - base;
        if (at < 0 || at >= player.getMediaItemCount()) {
            jump = n;
            finish();
            return;
        }
        player.seekToDefaultPosition(at);
        player.prepare();
        player.play();
    }

    private void commitNumber() {
        handler.removeCallbacks(typedGo);
        int n = typed.isEmpty() ? 0 : Integer.parseInt(typed);
        typed = "";
        hud.setVisibility(View.GONE);
        goChannel(n - 1);
    }

    /** Direct : chiffres de la télécommande = numéro affiché devant le nom de la chaîne ; 0 tout seul (ou « dernière chaîne ») = chaîne précédente. */
    private boolean numberKey(int code, boolean down, boolean first) {
        if (!live || total < 2) return false;
        int d = code >= KeyEvent.KEYCODE_0 && code <= KeyEvent.KEYCODE_9 ? code - KeyEvent.KEYCODE_0
                : code >= KeyEvent.KEYCODE_NUMPAD_0 && code <= KeyEvent.KEYCODE_NUMPAD_9 ? code - KeyEvent.KEYCODE_NUMPAD_0 : -1;
        boolean ok = code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER || code == KeyEvent.KEYCODE_NUMPAD_ENTER;
        if (code == KeyEvent.KEYCODE_LAST_CHANNEL || (d == 0 && typed.isEmpty())) {
            if (down && first) goChannel(lastChannel);
            return true;
        }
        if (!typed.isEmpty() && (ok || code == KeyEvent.KEYCODE_BACK)) {
            if (!down) {
                if (!ok) typed = "";
                commitNumber();
            }
            return true;
        }
        if (d < 0) return false;
        if (down && first && typed.length() < 6) {
            typed += d;
            int at = Integer.parseInt(typed) - 1 - base;
            hud.setText(at >= 0 && at < player.getMediaItemCount() ? titleAt(at) : typed);
            hud.setVisibility(View.VISIBLE);
            handler.removeCallbacks(hudHide);
            handler.removeCallbacks(typedGo);
            handler.postDelayed(typedGo, typed.length() >= String.valueOf(total).length() ? 500 : 1600);
        }
        return true;
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        boolean down = event.getAction() == KeyEvent.ACTION_DOWN;
        keyRep = event.getRepeatCount();
        if (player == null) return super.dispatchKeyEvent(event);
        if (locked && code == KeyEvent.KEYCODE_BACK) {
            // Écran verrouillé : Retour ne quitte pas, il affiche « Déverrouiller »
            if (!down) showUnlock();
            return true;
        }
        if (langDlg.getVisibility() == View.VISIBLE) {
            if (code == KeyEvent.KEYCODE_BACK) {
                if (!down) closeLangs();
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        if (panel.getVisibility() == View.VISIBLE) {
            // Épisodes : gauche ouvre la liste des saisons, droite en revient (sans refermer le panneau).
            boolean left = code == KeyEvent.KEYCODE_DPAD_LEFT, right = code == KeyEvent.KEYCODE_DPAD_RIGHT;
            if (episodesView && !live && !phone && (seasonsView ? right : left && seasonHead != null)) {
                if (down && event.getRepeatCount() == 0) showSeasons(!seasonsView, null);
                return true;
            }
            boolean mk = code == KeyEvent.KEYCODE_MENU || code == KeyEvent.KEYCODE_INFO || code == KeyEvent.KEYCODE_SETTINGS
                    || code == KeyEvent.KEYCODE_CAPTIONS || code == KeyEvent.KEYCODE_MEDIA_AUDIO_TRACK;
            if (code == KeyEvent.KEYCODE_BACK) {
                // Retour referme toujours le panneau d'un coup (la ligne « Retour aux réglages » existe pour passer de la liste des épisodes aux réglages).
                if (!down) closePanel();
                return true;
            }
            // Le panneau est à droite : flèche droite (ou la touche menu) le referme.
            if (mk || (!phone && !panelCols && code == KeyEvent.KEYCODE_DPAD_RIGHT)) {
                if (down && event.getRepeatCount() == 0) closePanel();
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        if (numberKey(code, down, event.getRepeatCount() == 0)) return true;
        // « Passer l'intro » affiché de lui-même : OK le valide.
        if (introBtn.getVisibility() == View.VISIBLE && !controls && !tvScrub && (code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER)) {
            if (down && event.getRepeatCount() == 0) skipIntro();
            return true;
        }
        if (!live && nextCard.getVisibility() == View.VISIBLE) {
            boolean okKey = code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER;
            if (tvScrub && (okKey || code == KeyEvent.KEYCODE_BACK)) endScrub(true);
            // Carte « Épisode suivant » affichée : OK enchaîne, Retour l'ignore.
            if (code == KeyEvent.KEYCODE_BACK && nextDismissed != player.getCurrentMediaItemIndex()) {
                if (!down) dismissNext();
                return true;
            }
            // Commandes affichées et bouton sélectionné : OK agit sur ce bouton, pas sur la carte.
            View sel = root.findFocus();
            if (okKey && !(controls && sel != null && sel != root && isCtl(sel))) {
                if (down && event.getRepeatCount() == 0) playNextNow();
                return true;
            }
        }
        if (code == KeyEvent.KEYCODE_BACK && tvScrub) {
            // Retour pendant un déplacement : on annule et on reste à la position actuelle.
            if (!down) endScrub(false);
            return true;
        }
        if (code == KeyEvent.KEYCODE_BACK) {
            // Un premier Retour masque les contrôles, le suivant quitte la vidéo.
            // Direct : le bandeau qui s'affiche seul à l'ouverture d'une chaîne ne compte pas, Retour revient aussitôt à la liste des chaînes.
            if (controls && !(tvLive && !tvNav)) {
                if (!down) showControls(false);
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        int rep0 = event.getRepeatCount();
        boolean dpad = code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_DPAD_DOWN || code == KeyEvent.KEYCODE_DPAD_LEFT
                || code == KeyEvent.KEYCODE_DPAD_RIGHT || code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER;
        // Télécommande : quand un bouton des commandes est sélectionné, les flèches se déplacent d'un bouton à l'autre (comme sur Netflix),
        // OK l'active, Retour referme les commandes. Sur la barre de progression, gauche / droite avancent et reculent.
        View foc = root.findFocus();
        boolean scrubKey = code == KeyEvent.KEYCODE_DPAD_LEFT || code == KeyEvent.KEYCODE_DPAD_RIGHT || code == KeyEvent.KEYCODE_MEDIA_REWIND
                || code == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD || code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER;
        // Un autre bouton que la barre est sélectionné, ou une autre touche : le déplacement en cours est validé d'abord.
        if (tvScrub && (!scrubKey || (foc != null && foc != root && foc != bar && !(foc == playIcon && !live) && isCtl(foc)))) endScrub(true);
        if (tvScrub && (code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER)) {
            if (down && rep0 == 0) endScrub(true);
            return true;
        }
        if (tvLive && dpad) return liveKey(event, code, down, rep0, foc);
        if (!phone && controls && dpad && foc != null && foc != root && isCtl(foc)) {
            if (down) showControls(true);
            if (foc == bar || (foc == playIcon && !live)) {
                boolean lr = code == KeyEvent.KEYCODE_DPAD_LEFT || code == KeyEvent.KEYCODE_DPAD_RIGHT;
                if (lr) {
                    if (down) tvScrubBy(code == KeyEvent.KEYCODE_DPAD_LEFT ? -1 : 1, rep0);
                    return true;
                }
                if (code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER) {
                    if (down && rep0 == 0) toggle();
                    return true;
                }
            }
            return super.dispatchKeyEvent(event);
        }
        // Film ou série : gauche / droite (ou retour / avance rapide) déplacent la position, avec aperçu image.
        if (!live && !phone && (code == KeyEvent.KEYCODE_DPAD_LEFT || code == KeyEvent.KEYCODE_DPAD_RIGHT
                || code == KeyEvent.KEYCODE_MEDIA_REWIND || code == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD)) {
            if (down) tvScrubBy(code == KeyEvent.KEYCODE_DPAD_LEFT || code == KeyEvent.KEYCODE_MEDIA_REWIND ? -1 : 1, rep0);
            return true;
        }
        // Film ou série : haut / bas affichent les commandes et y placent la sélection (haut : lecture, bas : audio et sous-titres).
        if (!live && !phone && (code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_DPAD_DOWN)) {
            if (down && rep0 == 0) {
                showControls(true);
                View t = code == KeyEvent.KEYCODE_DPAD_UP ? playIcon : (tvTool != null ? tvTool : bar);
                t.requestFocus();
            }
            return true;
        }
        // En direct : CH+/CH- changent de chaîne (haut / bas aussi hors télévision, au clavier).
        if (live) {
            if (code == KeyEvent.KEYCODE_CHANNEL_UP || code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_MEDIA_PREVIOUS) return channel(true, down);
            if (code == KeyEvent.KEYCODE_CHANNEL_DOWN || code == KeyEvent.KEYCODE_DPAD_DOWN || code == KeyEvent.KEYCODE_MEDIA_NEXT) return channel(false, down);
        }
        boolean menuKey = code == KeyEvent.KEYCODE_MENU || code == KeyEvent.KEYCODE_INFO || code == KeyEvent.KEYCODE_SETTINGS
                || code == KeyEvent.KEYCODE_CAPTIONS || code == KeyEvent.KEYCODE_MEDIA_AUDIO_TRACK;
        // Direct : OK ouvre les réglages (mettre un direct en pause n'a pas de sens) ; film : haut/bas les ouvrent.
        boolean openKey = menuKey || (live && (code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER))
                || (!live && phone && (code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_DPAD_DOWN));
        if (openKey) {
            boolean avKey = code == KeyEvent.KEYCODE_CAPTIONS || code == KeyEvent.KEYCODE_MEDIA_AUDIO_TRACK;
            if (down && event.getRepeatCount() == 0) openPanel(avKey);
            return true;
        }
        if (!down) {
            return code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER || code == KeyEvent.KEYCODE_DPAD_LEFT
                    || code == KeyEvent.KEYCODE_DPAD_RIGHT || code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_DPAD_DOWN
                    || super.dispatchKeyEvent(event);
        }
        int repeat = event.getRepeatCount();
        long step = 10000L * (1 + Math.min(repeat / 4, 5));
        switch (code) {
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_SPACE:
                if (repeat == 0) toggle();
                showControls(true);
                // Touche lecture / pause de la télécommande : la sélection revient dessus, même si elle était sur Retour.
                if (code == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE && !phone && !tvLive && playIcon != null && playIcon.isFocusable()) playIcon.requestFocus();
                return true;
            case KeyEvent.KEYCODE_MEDIA_PLAY:
                player.play();
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_MEDIA_PAUSE:
                player.pause();
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_DPAD_LEFT:
            case KeyEvent.KEYCODE_MEDIA_REWIND:
                skip(-step);
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_DPAD_RIGHT:
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
                skip(step);
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_DPAD_UP:
            case KeyEvent.KEYCODE_DPAD_DOWN:
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_MEDIA_NEXT:
                if (player.hasNextMediaItem()) player.seekToNextMediaItem();
                return true;
            case KeyEvent.KEYCODE_MEDIA_PREVIOUS:
                if (player.hasPreviousMediaItem()) player.seekToPreviousMediaItem();
                return true;
            default:
                return super.dispatchKeyEvent(event);
        }
    }

    /**
     * Direct sur télévision (demande de Corentin : télécommande avec seulement flèches, OK et Retour). Les flèches ne changent jamais de chaîne :
     * elles affichent les commandes, puis vont d'un bouton à l'autre. Gauche / droite dans une rangée, haut / bas d'une rangée à l'autre
     * (icônes du haut, lecture, pastilles). Bas arrive toujours sur « Chaînes ». Sur lecture / pause, gauche / droite reculent et avancent de 10 s, comme pour un film.
     */
    private boolean liveKey(KeyEvent event, int code, boolean down, int rep, View foc) {
        boolean up = code == KeyEvent.KEYCODE_DPAD_UP, dn = code == KeyEvent.KEYCODE_DPAD_DOWN;
        boolean left = code == KeyEvent.KEYCODE_DPAD_LEFT, right = code == KeyEvent.KEYCODE_DPAD_RIGHT;
        if (down && rep == 0) liveWake = !controls;
        if (liveWake) { // cet appui ne fait qu'afficher les commandes, même s'il dure
            if (down && rep == 0) {
                tvNav = true;
                showControls(true);
                View first = dn ? firstTool() : null;
                (first != null ? first : playIcon).requestFocus();
            }
            return true;
        }
        if (down) {
            tvNav = true;
            showControls(true);
        }
        if (foc == null || foc == root || !isCtl(foc)) { playIcon.requestFocus(); foc = playIcon; }
        if (!up && !dn && !left && !right) return super.dispatchKeyEvent(event); // OK
        if (!down) return true;
        android.view.ViewGroup rowIn = (android.view.ViewGroup) foc.getParent();
        View to = null;
        if (left || right) {
            if (foc == playIcon) {
                if (rep % 4 == 0 && (left || behindLive())) liveSkip(left ? -10000 : 10000);
                return true;
            }
            to = nextIn(rowIn, rowIn.indexOfChild(foc) + (left ? -1 : 1), left ? -1 : 1);
        } else if (foc == playIcon) {
            to = up ? nextIn(topIcons, 0, 1) : firstTool();
        } else if (rowIn == pills ? up : dn) to = playIcon;
        if (to != null) to.requestFocus();
        return true;
    }

    /** Direct : bouton atteint par « bas » depuis lecture / pause (« Chaînes » s'il y en a plusieurs), toujours le même. */
    private View firstTool() {
        return tvTool != null && tvTool.getParent() == pills && tvTool.isFocusable() ? tvTool : nextIn(pills, 0, 1);
    }

    /** Premier bouton sélectionnable d'une rangée, à partir de `at` dans le sens `step`. */
    private static View nextIn(android.view.ViewGroup row, int at, int step) {
        for (int i = at; i >= 0 && i < row.getChildCount(); i += step) {
            View v = row.getChildAt(i);
            if (v.isFocusable() && v.getVisibility() == View.VISIBLE) return v;
        }
        return null;
    }

    private void remember() {
        if (player == null) return;
        index = player.getCurrentMediaItemIndex();
        position = player.getCurrentPosition();
        long d = player.getDuration();
        if (d != C.TIME_UNSET && d > 0) {
            lastDuration = d;
            lastDurationIndex = index;
        }
    }

    /** Liste d'entiers reçue de l'application, séparés par des virgules. */
    private int[] ints(String key) {
        String v = getIntent().getStringExtra(key);
        if (v == null || v.isEmpty()) return new int[0];
        String[] a = v.split(",");
        int[] out = new int[a.length];
        for (int i = 0; i < a.length; i++) try { out[i] = Integer.parseInt(a[i]); } catch (NumberFormatException e) { /* 0 */ }
        return out;
    }

    /** Avancement de l'épisode en cours, pour le trait rouge de sa vignette (90 dernières secondes : terminé). */
    private void notePct() {
        if (live || player == null) return;
        int i = player.getCurrentMediaItemIndex();
        long d = player.getDuration(), p = player.getCurrentPosition();
        if (i < 0 || i >= pcts.length || d == C.TIME_UNSET || d <= 0 || p <= 5000) return;
        int v = (int) Math.max(1, Math.round(p * 100.0 / d));
        pcts[i] = d - p < 90_000 || v >= 95 ? 100 : v;
        if (i < resumes.length) resumes[i] = pcts[i] < 100 && p > 30_000 ? (int) (p / 1000) : 0;
    }

    /** Position transmise à l'application pendant la lecture (toutes les 10 s et à la mise en arrière-plan). */
    private void sendProgress() {
        if (live || player == null || player.getDuration() == C.TIME_UNSET) return;
        remember();
        notePct();
        sentAt = System.currentTimeMillis();
        NativePlayerPlugin.progress(index, position, lastDuration);
    }

    @Override
    public void finish() {
        remember();
        long duration = lastDurationIndex == index ? lastDuration : 0;
        setResult(RESULT_OK, new Intent()
                .putExtra("mode", modeChosen)
                .putExtra("picks", picks.toString())
                .putExtra("jump", jump)
                .putExtra("skipIl", learnedIl)
                .putExtra("skipIs", learnedIs)
                .putExtra("skipCr", learnedCr)
                .putExtra("index", index)
                .putExtra("ended", ended)
                .putExtra("failed", failed)
                .putExtra("position", position / 1000.0)
                .putExtra("duration", duration / 1000.0));
        // Retour à la page Chaînes : la chaîne continue dans la vignette.
        if (!handed && live && !failed && jump < 0 && player instanceof ExoPlayer && getIntent().getBooleanExtra("mini", false)
                && player.getPlayerError() == null && player.getPlaybackState() != Player.STATE_IDLE) {
            handed = true;
            player.removeListener(events);
            MiniPlayer.give((ExoPlayer) player);
        }
        super.finish();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        remember();
        out.putInt("index", index);
        out.putLong("position", position);
        super.onSaveInstanceState(out);
    }

    @Override
    protected void onDestroy() {
        if (frames != null) frames.release();
        super.onDestroy();
    }

    @Override
    protected void onStop() {
        handler.removeCallbacks(scrubCommit);
        if (frames != null) frames.pause();
        tvScrub = false;
        // Libère la connexion au serveur (abonnements limités à un flux).
        remember();
        if (!isFinishing()) sendProgress();
        handler.removeCallbacksAndMessages(null);
        typed = "";
        if (player != null) {
            if (view != null) view.setPlayer(null);
            if (!handed) player.release();
            player = null;
            vlc = null;
        }
        super.onStop();
    }
}
