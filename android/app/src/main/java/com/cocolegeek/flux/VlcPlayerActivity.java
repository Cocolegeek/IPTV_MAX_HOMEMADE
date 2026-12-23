package com.cocolegeek.flux;

import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.TypedValue;
import android.view.GestureDetector;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.graphics.drawable.StateListDrawable;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import java.util.ArrayList;
import java.util.Locale;
import org.videolan.libvlc.LibVLC;
import org.videolan.libvlc.Media;
import org.videolan.libvlc.MediaPlayer;
import org.videolan.libvlc.interfaces.IMedia;
import org.videolan.libvlc.util.VLCVideoLayout;

/** Second moteur vidéo (VLC), choisi dans les réglages : interface simple, mêmes gestes et touches que le lecteur principal. */
public class VlcPlayerActivity extends AppCompatActivity {
    private static final int RED = 0xFFE5322D;
    private LibVLC libVlc;
    private MediaPlayer mp;
    private VLCVideoLayout video;
    private String[] urls;
    private String[] titles;
    private String[] alts;
    private String origLang = "";
    private String audioMode = "auto";
    private String agent;
    private boolean live;
    private boolean ended = false;
    private boolean failed = false;
    private boolean noFallback;
    private boolean autoNext;
    private int buffer;
    private int index;
    private long startPos;
    private long vodRetryAt = 0;
    private long pendingSeek;
    private boolean prefsApplied;
    private final java.util.Set<Integer> retried = new java.util.HashSet<>();

    private final Handler handler = new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private View top;
    private View bottom;
    private TextView titleView;
    private TextView timeView;
    private Icon playBtn;
    private Bar seek;
    private View centerRow;
    private boolean tv;
    private FrameLayout langDlg;
    private LinearLayout langAudio, langSubs;
    private ScrollView panel;
    private LinearLayout panelList;
    private int pendA, pendS;
    private int aspectMode = 0;
    private float rateNow = 1f;
    private Slider lum;
    private float dragY, dragStartLum;
    private boolean lumDrag;
    private ProgressBar spinner;
    private boolean controls = true;
    private boolean dragging;
    private long length;
    private final Runnable autoHide = () -> {
        if (mp != null && mp.isPlaying()) showControls(false);
    };

    private static GradientDrawable fade(boolean fromTop) {
        return new GradientDrawable(fromTop ? GradientDrawable.Orientation.TOP_BOTTOM : GradientDrawable.Orientation.BOTTOM_TOP,
                new int[] {0xB3000000, 0x00000000});
    }

    private boolean detectTv() {
        android.app.UiModeManager ui = (android.app.UiModeManager) getSystemService(Context.UI_MODE_SERVICE);
        if (ui != null && ui.getCurrentModeType() == android.content.res.Configuration.UI_MODE_TYPE_TELEVISION) return true;
        return getPackageManager().hasSystemFeature(android.content.pm.PackageManager.FEATURE_LEANBACK);
    }

    private int dp(float v) {
        return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()));
    }

    private TextView text(float sp, int color) {
        TextView t = new TextView(this);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setShadowLayer(6, 0, 1, 0x99000000);
        return t;
    }

    private static String clock(long ms) {
        long s = Math.max(0, ms / 1000);
        return s >= 3600 ? String.format(Locale.US, "%d:%02d:%02d", s / 3600, (s / 60) % 60, s % 60)
                : String.format(Locale.US, "%d:%02d", s / 60, s % 60);
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        Intent in = getIntent();
        urls = in.getStringArrayExtra("urls");
        titles = in.getStringArrayExtra("titles");
        alts = in.getStringArrayExtra("alts");
        String ol = in.getStringExtra("origLang");
        origLang = ol == null ? "" : ol;
        String am = in.getStringExtra("audioMode");
        audioMode = am == null ? "auto" : am;
        agent = in.getStringExtra("userAgent");
        noFallback = in.getBooleanExtra("fallback", false);
        live = in.getBooleanExtra("live", false);
        autoNext = in.getBooleanExtra("autoNext", true);
        buffer = Math.max(10, in.getIntExtra("buffer", 30));
        index = saved != null ? saved.getInt("index") : in.getIntExtra("index", 0);
        startPos = saved != null ? saved.getLong("position") : (long) (in.getDoubleExtra("position", 0) * 1000);
        tv = detectTv();
        build();
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), root);
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }

    private void build() {
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        video = new VLCVideoLayout(this);
        root.addView(video, new FrameLayout.LayoutParams(-1, -1));

        spinner = new ProgressBar(this);
        spinner.setIndeterminate(true);
        spinner.getIndeterminateDrawable().setColorFilter(RED, android.graphics.PorterDuff.Mode.SRC_IN);
        root.addView(spinner, new FrameLayout.LayoutParams(dp(54), dp(54), Gravity.CENTER));

        // Même présentation que le lecteur ExoPlayer : dégradés, icônes dessinées, barre rouge fine.
        FrameLayout t = new FrameLayout(this);
        t.setBackground(fade(true));
        t.setPadding(dp(16), dp(12), dp(16), dp(36));
        Icon back = new Icon(this, Icon.BACK);
        back.setOnClickListener(v -> finish());
        t.addView(back, new FrameLayout.LayoutParams(dp(48), dp(48), Gravity.START | Gravity.CENTER_VERTICAL));
        titleView = text(18, Color.WHITE);
        titleView.setTypeface(titleView.getTypeface(), android.graphics.Typeface.BOLD);
        titleView.setSingleLine(true);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        if (!tv) titleView.setGravity(Gravity.CENTER_HORIZONTAL);
        FrameLayout.LayoutParams tp = new FrameLayout.LayoutParams(-1, -2, Gravity.CENTER_VERTICAL);
        tp.leftMargin = dp(60);
        tp.rightMargin = dp(60);
        t.addView(titleView, tp);
        Icon gear = new Icon(this, Icon.GEAR);
        gear.setOnClickListener(v -> menu());
        t.addView(gear, new FrameLayout.LayoutParams(dp(48), dp(48), Gravity.END | Gravity.CENTER_VERTICAL));
        top = t;
        root.addView(top, new FrameLayout.LayoutParams(-1, -2, Gravity.TOP));

        LinearLayout center = new LinearLayout(this);
        center.setOrientation(LinearLayout.HORIZONTAL);
        center.setGravity(Gravity.CENTER);
        if (!live) {
            Icon rew = new Icon(this, tv ? Icon.SEEK_BACK : Icon.REPLAY);
            rew.setOnClickListener(v -> {
                skip(-10000);
                showControls(true);
            });
            LinearLayout.LayoutParams rl = new LinearLayout.LayoutParams(dp(tv ? 56 : 68), dp(tv ? 56 : 68));
            rl.leftMargin = dp(10);
            center.addView(rew, rl);
        }
        playBtn = new Icon(this, Icon.PAUSE);
        if (tv) {
            GradientDrawable disc = new GradientDrawable();
            disc.setShape(GradientDrawable.OVAL);
            disc.setColor(0x66000000);
            playBtn.setBackground(disc);
        }
        playBtn.setOnClickListener(v -> {
            toggle();
            showControls(true);
        });
        LinearLayout.LayoutParams pl = new LinearLayout.LayoutParams(dp(tv ? 80 : 92), dp(tv ? 80 : 92));
        pl.leftMargin = dp(tv ? 18 : 40);
        pl.rightMargin = dp(tv ? 18 : 40);
        center.addView(playBtn, pl);
        if (!live) {
            Icon fwd = new Icon(this, tv ? Icon.SEEK_FWD : Icon.FORWARD);
            fwd.setOnClickListener(v -> {
                skip(10000);
                showControls(true);
            });
            LinearLayout.LayoutParams fl = new LinearLayout.LayoutParams(dp(tv ? 56 : 68), dp(tv ? 56 : 68));
            fl.rightMargin = dp(10);
            center.addView(fwd, fl);
        }
        centerRow = center;
        root.addView(center, new FrameLayout.LayoutParams(-2, -2, Gravity.CENTER));

        LinearLayout b = new LinearLayout(this);
        b.setOrientation(LinearLayout.VERTICAL);
        b.setBackground(fade(false));
        b.setPadding(dp(28), dp(48), dp(28), dp(10));
        timeView = text(14, Color.WHITE);
        seek = new Bar(this);
        seek.red = true;
        seek.setOnTouchListener((v, e) -> {
            if (live || length <= 0) return true;
            float f = Math.max(0f, Math.min(1f, e.getX() / Math.max(1, v.getWidth())));
            int act = e.getActionMasked();
            if (act == MotionEvent.ACTION_DOWN || act == MotionEvent.ACTION_MOVE) {
                dragging = true;
                seek.frac = f;
                seek.invalidate();
                timeView.setText(clock((long) (length * f)) + " / " + clock(length));
            } else if (act == MotionEvent.ACTION_UP || act == MotionEvent.ACTION_CANCEL) {
                dragging = false;
                if (act == MotionEvent.ACTION_UP && mp != null) mp.setTime((long) (length * f));
                showControls(true);
            }
            return true;
        });
        LinearLayout line = new LinearLayout(this);
        line.setOrientation(LinearLayout.HORIZONTAL);
        line.setGravity(Gravity.CENTER_VERTICAL);
        if (live) {
            seek.setVisibility(View.GONE);
            line.addView(timeView, new LinearLayout.LayoutParams(-2, -2));
        } else {
            line.addView(seek, new LinearLayout.LayoutParams(0, dp(32), 1f));
            LinearLayout.LayoutParams tl = new LinearLayout.LayoutParams(-2, -2);
            tl.leftMargin = dp(14);
            line.addView(timeView, tl);
        }
        b.addView(line, new LinearLayout.LayoutParams(-1, dp(36)));
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER);
        if (live) {
            TextView badge = text(13, RED);
            badge.setTypeface(badge.getTypeface(), android.graphics.Typeface.BOLD);
            badge.setText("● EN DIRECT");
            badge.setGravity(Gravity.CENTER_VERTICAL);
            row.addView(badge, new LinearLayout.LayoutParams(0, dp(44), 1f));
        }
        row.addView(tool(Icon.CC, "Audio et sous-titres", this::openLangs), new LinearLayout.LayoutParams(0, dp(44), 1f));
        if (!live && urls.length > 1) {
            row.addView(tool(Icon.LIST, "Épisodes", () -> openPanel(true)), new LinearLayout.LayoutParams(0, dp(44), 1f));
            row.addView(tool(Icon.NEXT, "Épisode suivant", () -> {
                if (index < urls.length - 1) { startPos = 0; load(index + 1); }
                showControls(true);
            }), new LinearLayout.LayoutParams(0, dp(44), 1f));
        }
        b.addView(row, new LinearLayout.LayoutParams(-1, dp(48)));
        bottom = b;
        root.addView(bottom, new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM));
        if (live) {
            timeView.setText("● EN DIRECT");
            timeView.setTextColor(RED);
            seek.setVisibility(View.GONE);
        }

        // Panneau de réglages (à droite) et boîte « Audio | Sous-titres » : mêmes que dans le lecteur ExoPlayer.
        panel = new ScrollView(this);
        panel.setBackgroundColor(0xF0101018);
        panel.setVisibility(View.GONE);
        panel.setClickable(true);
        panelList = new LinearLayout(this);
        panelList.setOrientation(LinearLayout.VERTICAL);
        panelList.setPadding(dp(8), dp(20), dp(8), dp(20));
        panel.addView(panelList, new FrameLayout.LayoutParams(-1, -2));
        root.addView(panel, new FrameLayout.LayoutParams(dp(340), -1, Gravity.END));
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
        if (!tv) {
            lum = new Slider(this);
            lum.frac = currentBrightness();
            FrameLayout.LayoutParams lmp = new FrameLayout.LayoutParams(dp(40), dp(180), Gravity.START | Gravity.CENTER_VERTICAL);
            lmp.leftMargin = dp(18);
            root.addView(lum, lmp);
        }

        final GestureDetector taps = new GestureDetector(this, new GestureDetector.SimpleOnGestureListener() {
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
                float x = e.getX() / Math.max(1, root.getWidth());
                if (live || (x > 0.33f && x < 0.67f)) toggle(); else skip(x < 0.5f ? -10000 : 10000);
                return true;
            }
        });
        root.setOnTouchListener((v, e) -> {
            if (lum != null) {
                int act = e.getActionMasked();
                float w = Math.max(1, root.getWidth());
                if (act == MotionEvent.ACTION_DOWN) {
                    dragY = e.getY();
                    dragStartLum = currentBrightness();
                    lumDrag = false;
                } else if (act == MotionEvent.ACTION_MOVE && e.getX() / w < 0.33f && Math.abs(e.getY() - dragY) > dp(14)) {
                    lumDrag = true;
                    setBrightness(dragStartLum + (dragY - e.getY()) / Math.max(1, root.getHeight() * 0.6f));
                    return true;
                } else if (act == MotionEvent.ACTION_UP && lumDrag) {
                    lumDrag = false;
                    return true;
                }
            }
            return taps.onTouchEvent(e);
        });
        setContentView(root);
        showControls(true);
    }

    @Override
    protected void onStart() {
        super.onStart();
        ArrayList<String> opts = new ArrayList<>();
        opts.add("--network-caching=" + (live ? 5000 : Math.min(buffer, 45) * 1000 / 3));
        opts.add("--http-reconnect");
        opts.add("--no-drop-late-frames");
        opts.add("--no-skip-frames");
        try {
            libVlc = new LibVLC(this, opts);
            mp = new MediaPlayer(libVlc);
            mp.attachViews(video, null, false, false);
            mp.setEventListener(this::onEvent);
        } catch (Throwable e) {
            if (!noFallback) failed = true; else Toast.makeText(this, "Le moteur VLC ne démarre pas sur cet appareil", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        pendingSeek = live ? 0 : startPos;
        load(index);
        handler.post(tick);
    }

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            refresh();
            handler.postDelayed(this, 500);
        }
    };

    private void load(int i) {
        if (mp == null) return;
        index = Math.max(0, Math.min(i, urls.length - 1));
        prefsApplied = false;
        titleView.setText(titles != null && index < titles.length ? titles[index] : "");
        Media m = new Media(libVlc, Uri.parse(urls[index]));
        if (agent != null) m.addOption(":http-user-agent=" + agent);
        m.setHWDecoderEnabled(true, false);
        mp.setMedia(m);
        m.release();
        mp.play();
        // Direct : rien après 12 s → adresse de secours (HLS ↔ MPEG-TS).
        final int at = index;
        handler.postDelayed(() -> {
            if (mp != null && live && index == at && !mp.isPlaying() && !prefsApplied) swapToAlt();
        }, 12000);
        // Film ou série : rien ne démarre après 25 s → l'autre moteur prend le relais.
        if (!live && !noFallback) handler.postDelayed(() -> {
            if (mp != null && !prefsApplied && !isFinishing()) { failed = true; finish(); }
        }, 25000);
    }

    private boolean swapToAlt() {
        if (!live || alts == null || index >= alts.length || alts[index] == null || alts[index].isEmpty() || !retried.add(index)) return false;
        urls[index] = alts[index];
        load(index);
        return true;
    }

    private void onEvent(MediaPlayer.Event e) {
        switch (e.type) {
            case MediaPlayer.Event.Playing:
                if (!prefsApplied) {
                    prefsApplied = true;
                    handler.postDelayed(this::applyLanguages, 1500);
                }
                if (pendingSeek > 0) {
                    mp.setTime(pendingSeek);
                    pendingSeek = 0;
                }
                break;
            case MediaPlayer.Event.LengthChanged:
                length = e.getLengthChanged();
                break;
            case MediaPlayer.Event.Buffering:
                spinner.setVisibility(e.getBuffering() < 100f ? View.VISIBLE : View.GONE);
                break;
            case MediaPlayer.Event.EncounteredError:
                if (swapToAlt()) return;
                // Film ou série : connexion coupée par le serveur (longue pause…), on se reconnecte à la même position, une fois toutes les 20 s.
                if (!live && System.currentTimeMillis() - vodRetryAt > 20000 && mp != null) {
                    vodRetryAt = System.currentTimeMillis();
                    pendingSeek = Math.max(0, mp.getTime());
                    load(index);
                    break;
                }
                if (!noFallback) { failed = true; finish(); break; }
                Toast.makeText(this, "Flux indisponible", Toast.LENGTH_LONG).show();
                showControls(true);
                break;
            case MediaPlayer.Event.EndReached:
                if (live) {
                    if (!swapToAlt()) load(index);
                } else if (autoNext && index < urls.length - 1) {
                    startPos = 0;
                    load(index + 1);
                } else {
                    ended = true;
                    finish();
                }
                break;
            default:
                break;
        }
    }

    private String[] codes(String code) {
        ArrayList<String> out = new ArrayList<>();
        out.add(code);
        if ("fr".equals(code)) {
            out.add("fra");
            out.add("fre");
        } else {
            try {
                out.add(new Locale(code).getISO3Language());
            } catch (Exception ignored) {
                // code inconnu : seul le code court sert
            }
        }
        return out.toArray(new String[0]);
    }

    private static boolean matches(String lang, String[] list) {
        if (lang == null) return false;
        for (String c : list) if (lang.equalsIgnoreCase(c)) return true;
        return false;
    }

    /** Langue de l'audio et des sous-titres selon le réglage (auto : VO sous-titrée en français si le film est étranger). */
    private void applyLanguages() {
        if (mp == null || mp.getMedia() == null) return;
        boolean foreign = !origLang.isEmpty() && !"fr".equals(origLang);
        String mode = audioMode;
        if (!"vf".equals(mode) && !"vo".equals(mode) && !"vostfr".equals(mode)) mode = foreign ? "vostfr" : "vf";
        String[] audio = codes("vf".equals(mode) || origLang.isEmpty() ? "fr" : origLang);
        String[] subs = codes("fr");
        IMedia media = mp.getMedia();
        int audioId = Integer.MIN_VALUE;
        int subId = Integer.MIN_VALUE;
        for (int i = 0; i < media.getTrackCount(); i++) {
            IMedia.Track t = media.getTrack(i);
            if (t.type == IMedia.Track.Type.Audio && audioId == Integer.MIN_VALUE && matches(t.language, audio)) audioId = t.id;
            if (t.type == IMedia.Track.Type.Text && subId == Integer.MIN_VALUE && matches(t.language, subs)) subId = t.id;
        }
        if (audioId != Integer.MIN_VALUE) mp.setAudioTrack(audioId);
        if ("vostfr".equals(mode) && subId != Integer.MIN_VALUE) mp.setSpuTrack(subId); else if (!"vostfr".equals(mode)) mp.setSpuTrack(-1);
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

    private LinearLayout tool(int kind, String label, Runnable action) {
        LinearLayout t = new LinearLayout(this);
        t.setOrientation(LinearLayout.HORIZONTAL);
        t.setGravity(Gravity.CENTER);
        t.setClickable(true);
        t.setFocusable(true);
        t.setOnClickListener(v -> action.run());
        Icon ic = new Icon(this, kind);
        ic.setClickable(false);
        ic.setFocusable(false);
        t.addView(ic, new LinearLayout.LayoutParams(dp(24), dp(24)));
        TextView l = text(13, Color.WHITE);
        l.setTypeface(l.getTypeface(), android.graphics.Typeface.BOLD);
        l.setText(label);
        l.setSingleLine(true);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-2, -2);
        lp.leftMargin = dp(8);
        t.addView(l, lp);
        return t;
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

    private TextView row(LinearLayout into, String label, boolean selected, Runnable action) {
        TextView r = text(16, selected ? RED : Color.WHITE);
        r.setShadowLayer(0, 0, 0, 0);
        r.setText((selected ? "✓  " : "     ") + label);
        r.setPadding(dp(14), dp(12), dp(14), dp(12));
        r.setBackground(focusable(0x00000000, 0x33FFFFFF, dp(10)));
        r.setFocusable(true);
        r.setClickable(true);
        r.setOnClickListener(v -> action.run());
        into.addView(r);
        return r;
    }

    private void header(String label) {
        TextView h = text(12, 0xAAFFFFFF);
        h.setTypeface(h.getTypeface(), android.graphics.Typeface.BOLD);
        h.setShadowLayer(0, 0, 0, 0);
        h.setText(label.toUpperCase(Locale.FRENCH));
        h.setPadding(dp(14), dp(16), dp(14), dp(6));
        panelList.addView(h);
    }

    /** Réglages (roue crantée) ou liste des épisodes : panneau à droite, comme dans ExoPlayer. */
    private void openPanel(boolean episodes) {
        if (mp == null) return;
        showControls(false);
        panelList.removeAllViews();
        TextView focus = null;
        if (episodes) {
            header("Épisodes");
            for (int i = 0; i < urls.length; i++) {
                final int at = i;
                String t = titles != null && i < titles.length && titles[i] != null ? titles[i] : "Épisode " + (i + 1);
                TextView r = row(panelList, t, i == index, () -> {
                    closePanel();
                    startPos = 0;
                    load(at);
                    showControls(true);
                });
                if (i == index) focus = r;
            }
        } else {
            header("Audio et sous-titres");
            focus = row(panelList, "Choisir l'audio et les sous-titres", false, () -> {
                closePanel();
                openLangs();
            });
            if (!live && urls.length > 1) row(panelList, "Épisodes", false, () -> openPanel(true));
            header("Format de l'image");
            final String[] names = {"Ajusté", "Remplir l'écran", "16:9", "4:3"};
            final MediaPlayer.ScaleType[] types = {MediaPlayer.ScaleType.SURFACE_BEST_FIT, MediaPlayer.ScaleType.SURFACE_FILL, MediaPlayer.ScaleType.SURFACE_16_9, MediaPlayer.ScaleType.SURFACE_4_3};
            for (int i = 0; i < names.length; i++) {
                final int k = i;
                row(panelList, names[i], aspectMode == i, () -> {
                    aspectMode = k;
                    mp.setVideoScale(types[k]);
                    openPanel(false);
                });
            }
            if (!live) {
                header("Vitesse");
                final String[] sp = {"0,75×", "Normale", "1,25×", "1,5×", "2×"};
                final float[] rates = {0.75f, 1f, 1.25f, 1.5f, 2f};
                for (int i = 0; i < sp.length; i++) {
                    final int k = i;
                    row(panelList, sp[i], Math.abs(rateNow - rates[i]) < 0.01f, () -> {
                        rateNow = rates[k];
                        mp.setRate(rates[k]);
                        openPanel(false);
                    });
                }
            }
        }
        panel.setVisibility(View.VISIBLE);
        panel.scrollTo(0, 0);
        if (focus != null) focus.requestFocus();
    }

    private void closePanel() {
        panel.setVisibility(View.GONE);
        root.requestFocus();
    }

    private void menu() {
        openPanel(false);
    }

    private LinearLayout langColumn(LinearLayout cols, String title) {
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        TextView h = text(22, Color.WHITE);
        h.setTypeface(h.getTypeface(), android.graphics.Typeface.BOLD);
        h.setShadowLayer(0, 0, 0, 0);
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
        TextView t = text(16, primary ? Color.BLACK : Color.WHITE);
        t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
        t.setShadowLayer(0, 0, 0, 0);
        t.setText(label);
        t.setGravity(Gravity.CENTER);
        t.setPadding(dp(30), dp(12), dp(30), dp(12));
        t.setBackground(focusable(primary ? Color.WHITE : 0xFF3A3A40, primary ? Color.WHITE : 0xFF55555C, dp(8)));
        t.setFocusable(true);
        t.setClickable(true);
        return t;
    }

    private void langRow(LinearLayout col, String label, boolean selected, Runnable action) {
        TextView r = text(16, Color.WHITE);
        r.setShadowLayer(0, 0, 0, 0);
        if (selected) r.setTypeface(r.getTypeface(), android.graphics.Typeface.BOLD);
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
        r.setFocusable(true);
        r.setClickable(true);
        r.setOnClickListener(v -> action.run());
        col.addView(r);
    }

    private void langNote(LinearLayout col, String message) {
        TextView n = text(14, 0xAAFFFFFF);
        n.setShadowLayer(0, 0, 0, 0);
        n.setText(message);
        n.setPadding(dp(14), dp(12), dp(14), dp(12));
        col.addView(n);
    }

    private void openLangs() {
        if (mp == null) return;
        pendA = mp.getAudioTrack();
        pendS = mp.getSpuTrack();
        showControls(false);
        buildLangs();
        langDlg.setVisibility(View.VISIBLE);
    }

    private void buildLangs() {
        langAudio.removeAllViews();
        langSubs.removeAllViews();
        MediaPlayer.TrackDescription[] a = mp.getAudioTracks();
        int n = 0;
        if (a != null) {
            for (MediaPlayer.TrackDescription t : a) {
                if (t.id == -1) continue;
                n++;
                final int id = t.id;
                langRow(langAudio, t.name == null ? "Piste " + n : t.name, pendA == id, () -> {
                    pendA = id;
                    buildLangs();
                });
            }
        }
        if (n <= 1 && n == 0) langNote(langAudio, "Une seule piste audio sur ce flux.");
        langRow(langSubs, "Désactivés", pendS == -1, () -> {
            pendS = -1;
            buildLangs();
        });
        MediaPlayer.TrackDescription[] sp = mp.getSpuTracks();
        int s = 0;
        if (sp != null) {
            for (MediaPlayer.TrackDescription t : sp) {
                if (t.id == -1) continue;
                s++;
                final int id = t.id;
                langRow(langSubs, t.name == null ? "Sous-titres " + s : t.name, pendS == id, () -> {
                    pendS = id;
                    buildLangs();
                });
            }
        }
        if (s == 0) langNote(langSubs, "Aucun sous-titre sur ce flux.");
    }

    private void applyLangs() {
        if (mp != null) {
            mp.setAudioTrack(pendA);
            mp.setSpuTrack(pendS);
        }
        closeLangs();
    }

    private void closeLangs() {
        langDlg.setVisibility(View.GONE);
        root.requestFocus();
        showControls(true);
    }

    private void toggle() {
        if (mp == null) return;
        if (mp.isPlaying()) mp.pause(); else mp.play();
        refresh();
    }

    private void skip(long ms) {
        if (mp == null || live) return;
        long target = Math.max(0, mp.getTime() + ms);
        if (length > 0) target = Math.min(target, Math.max(0, length - 1000));
        mp.setTime(target);
        refresh();
    }

    private void showControls(boolean show) {
        boolean controls0 = controls;
        controls = show;
        int v = show ? View.VISIBLE : View.GONE;
        top.setVisibility(v);
        bottom.setVisibility(v);
        centerRow.setVisibility(v);
        if (show && tv && !controls0) playBtn.requestFocus();
        handler.removeCallbacks(autoHide);
        if (show) {
            refresh();
            handler.postDelayed(autoHide, 3500);
        }
    }

    private void refresh() {
        if (mp == null) return;
        playBtn.set(mp.isPlaying() ? Icon.PAUSE : Icon.PLAY);
        if (!live && !dragging) {
            long pos = mp.getTime();
            timeView.setText(length > 0 ? clock(pos) + " / " + clock(length) : clock(pos));
            seek.frac = length > 0 ? Math.min(1f, (float) pos / length) : 0f;
            seek.invalidate();
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        boolean down = event.getAction() == KeyEvent.ACTION_DOWN;
        if (mp == null) return super.dispatchKeyEvent(event);
        if (langDlg.getVisibility() == View.VISIBLE) {
            if (code == KeyEvent.KEYCODE_BACK) {
                if (!down) closeLangs();
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        if (panel.getVisibility() == View.VISIBLE) {
            if (code == KeyEvent.KEYCODE_BACK || code == KeyEvent.KEYCODE_MENU || code == KeyEvent.KEYCODE_DPAD_RIGHT) {
                if (down && event.getRepeatCount() == 0 || code == KeyEvent.KEYCODE_BACK && !down) closePanel();
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        // Une icône ou un bouton sélectionné à la télécommande : OK l'active (retour, réglages, -10 s…).
        View fv = getCurrentFocus();
        if (tv && fv != null && fv != playBtn && fv != root && (code == KeyEvent.KEYCODE_DPAD_CENTER || code == KeyEvent.KEYCODE_ENTER)) {
            if (down) showControls(true);
            return super.dispatchKeyEvent(event);
        }
        if (code == KeyEvent.KEYCODE_BACK) {
            if (controls) {
                if (!down) showControls(false);
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        if (live && (code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_CHANNEL_UP || code == KeyEvent.KEYCODE_MEDIA_PREVIOUS)) {
            if (down && index > 0) load(index - 1);
            return true;
        }
        if (live && (code == KeyEvent.KEYCODE_DPAD_DOWN || code == KeyEvent.KEYCODE_CHANNEL_DOWN || code == KeyEvent.KEYCODE_MEDIA_NEXT)) {
            if (down && index < urls.length - 1) load(index + 1);
            return true;
        }
        if (!down) return super.dispatchKeyEvent(event);
        switch (code) {
            case KeyEvent.KEYCODE_MENU:
            case KeyEvent.KEYCODE_INFO:
            case KeyEvent.KEYCODE_SETTINGS:
                menu();
                return true;
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_ENTER:
                if (live) menu(); else toggle();
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:
            case KeyEvent.KEYCODE_SPACE:
                toggle();
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_MEDIA_PLAY:
                mp.play();
                return true;
            case KeyEvent.KEYCODE_MEDIA_PAUSE:
                mp.pause();
                return true;
            case KeyEvent.KEYCODE_DPAD_LEFT:
            case KeyEvent.KEYCODE_MEDIA_REWIND:
                skip(-10000L * (1 + Math.min(event.getRepeatCount() / 4, 5)));
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_DPAD_RIGHT:
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD:
                skip(10000L * (1 + Math.min(event.getRepeatCount() / 4, 5)));
                showControls(true);
                return true;
            case KeyEvent.KEYCODE_DPAD_UP:
            case KeyEvent.KEYCODE_DPAD_DOWN:
                menu();
                return true;
            default:
                return super.dispatchKeyEvent(event);
        }
    }

    @Override
    public void finish() {
        long pos = mp == null ? startPos : mp.getTime();
        long len = mp == null ? length : mp.getLength();
        setResult(RESULT_OK, new Intent()
                .putExtra("index", index)
                .putExtra("ended", ended)
                .putExtra("failed", failed)
                .putExtra("position", pos / 1000.0)
                .putExtra("duration", len <= 0 ? 0 : len / 1000.0));
        super.finish();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        out.putInt("index", index);
        out.putLong("position", mp == null ? startPos : mp.getTime());
        super.onSaveInstanceState(out);
    }

    @Override
    protected void onStop() {
        handler.removeCallbacksAndMessages(null);
        if (mp != null) {
            startPos = mp.getTime();
            mp.setEventListener(null);
            mp.stop();
            mp.detachViews();
            mp.release();
            mp = null;
        }
        if (libVlc != null) {
            libVlc.release();
            libVlc = null;
        }
        super.onStop();
    }
}
