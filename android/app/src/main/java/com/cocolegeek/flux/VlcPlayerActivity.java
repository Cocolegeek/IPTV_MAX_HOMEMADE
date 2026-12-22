package com.cocolegeek.flux;

import android.app.AlertDialog;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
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
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.SeekBar;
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
    private TextView playBtn;
    private SeekBar seek;
    private ProgressBar spinner;
    private boolean controls = true;
    private boolean dragging;
    private long length;
    private final Runnable autoHide = () -> {
        if (mp != null && mp.isPlaying()) showControls(false);
    };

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
        live = in.getBooleanExtra("live", false);
        autoNext = in.getBooleanExtra("autoNext", true);
        buffer = Math.max(10, in.getIntExtra("buffer", 30));
        index = saved != null ? saved.getInt("index") : in.getIntExtra("index", 0);
        startPos = saved != null ? saved.getLong("position") : (long) (in.getDoubleExtra("position", 0) * 1000);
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

        FrameLayout t = new FrameLayout(this);
        t.setPadding(dp(16), dp(12), dp(16), dp(24));
        t.setBackgroundColor(0x88000000);
        TextView back = text(30, Color.WHITE);
        back.setText("‹");
        back.setGravity(Gravity.CENTER);
        back.setOnClickListener(v -> finish());
        t.addView(back, new FrameLayout.LayoutParams(dp(48), dp(48), Gravity.START | Gravity.CENTER_VERTICAL));
        titleView = text(18, Color.WHITE);
        titleView.setSingleLine(true);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        FrameLayout.LayoutParams tp = new FrameLayout.LayoutParams(-1, -2, Gravity.CENTER_VERTICAL);
        tp.leftMargin = dp(60);
        tp.rightMargin = dp(110);
        t.addView(titleView, tp);
        TextView opts = text(14, Color.WHITE);
        opts.setText("Réglages");
        opts.setPadding(dp(14), dp(8), dp(14), dp(8));
        opts.setOnClickListener(v -> menu());
        t.addView(opts, new FrameLayout.LayoutParams(-2, -2, Gravity.END | Gravity.CENTER_VERTICAL));
        top = t;
        root.addView(top, new FrameLayout.LayoutParams(-1, -2, Gravity.TOP));

        playBtn = text(36, Color.WHITE);
        playBtn.setGravity(Gravity.CENTER);
        playBtn.setOnClickListener(v -> {
            toggle();
            showControls(true);
        });
        root.addView(playBtn, new FrameLayout.LayoutParams(dp(84), dp(84), Gravity.CENTER));

        LinearLayout b = new LinearLayout(this);
        b.setOrientation(LinearLayout.VERTICAL);
        b.setPadding(dp(24), dp(24), dp(24), dp(12));
        b.setBackgroundColor(0x88000000);
        timeView = text(14, Color.WHITE);
        b.addView(timeView, new LinearLayout.LayoutParams(-2, -2));
        seek = new SeekBar(this);
        seek.setMax(1000);
        seek.getProgressDrawable().setColorFilter(RED, android.graphics.PorterDuff.Mode.SRC_IN);
        seek.getThumb().setColorFilter(Color.WHITE, android.graphics.PorterDuff.Mode.SRC_IN);
        seek.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar s, int p, boolean fromUser) {
                if (fromUser && length > 0) timeView.setText(clock(length * p / 1000) + " / " + clock(length));
            }

            @Override
            public void onStartTrackingTouch(SeekBar s) {
                dragging = true;
            }

            @Override
            public void onStopTrackingTouch(SeekBar s) {
                dragging = false;
                if (mp != null && length > 0) mp.setTime(length * s.getProgress() / 1000);
                showControls(true);
            }
        });
        b.addView(seek, new LinearLayout.LayoutParams(-1, -2));
        bottom = b;
        root.addView(bottom, new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM));
        if (live) {
            timeView.setText("● EN DIRECT");
            timeView.setTextColor(RED);
            seek.setVisibility(View.GONE);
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
        root.setOnTouchListener((v, e) -> taps.onTouchEvent(e));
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
            Toast.makeText(this, "Le moteur VLC ne démarre pas sur cet appareil", Toast.LENGTH_LONG).show();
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

    private void menu() {
        if (mp == null) return;
        final String[] items = live ? new String[] {"Audio", "Sous-titres", "Format de l'image"} : new String[] {"Audio", "Sous-titres", "Format de l'image", "Vitesse"};
        new AlertDialog.Builder(this).setTitle("Réglages").setItems(items, (d, which) -> {
            if (which == 0) pickTrack(mp.getAudioTracks(), mp.getAudioTrack(), true);
            else if (which == 1) pickTrack(mp.getSpuTracks(), mp.getSpuTrack(), false);
            else if (which == 2) pickAspect();
            else pickSpeed();
        }).show();
    }

    private void pickTrack(MediaPlayer.TrackDescription[] tracks, int current, boolean audio) {
        if (tracks == null || tracks.length == 0) {
            Toast.makeText(this, audio ? "Une seule piste audio" : "Aucun sous-titre dans ce flux", Toast.LENGTH_SHORT).show();
            return;
        }
        final String[] names = new String[tracks.length];
        int checked = 0;
        for (int i = 0; i < tracks.length; i++) {
            String n = tracks[i].name == null ? "Piste " + (i + 1) : tracks[i].name;
            names[i] = tracks[i].id == -1 ? "Désactivés" : n;
            if (tracks[i].id == current) checked = i;
        }
        final MediaPlayer.TrackDescription[] list = tracks;
        new AlertDialog.Builder(this).setTitle(audio ? "Audio" : "Sous-titres").setSingleChoiceItems(names, checked, (d, which) -> {
            if (audio) mp.setAudioTrack(list[which].id); else mp.setSpuTrack(list[which].id);
            d.dismiss();
        }).show();
    }

    private void pickAspect() {
        final String[] names = {"Ajusté", "Remplir l'écran", "16:9", "4:3"};
        new AlertDialog.Builder(this).setTitle("Format de l'image").setItems(names, (d, which) -> {
            if (which == 0) mp.setVideoScale(MediaPlayer.ScaleType.SURFACE_BEST_FIT);
            else if (which == 1) mp.setVideoScale(MediaPlayer.ScaleType.SURFACE_FILL);
            else if (which == 2) mp.setVideoScale(MediaPlayer.ScaleType.SURFACE_16_9);
            else mp.setVideoScale(MediaPlayer.ScaleType.SURFACE_4_3);
        }).show();
    }

    private void pickSpeed() {
        final String[] names = {"0,75×", "Normale", "1,25×", "1,5×", "2×"};
        final float[] rates = {0.75f, 1f, 1.25f, 1.5f, 2f};
        new AlertDialog.Builder(this).setTitle("Vitesse").setItems(names, (d, which) -> mp.setRate(rates[which])).show();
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
        controls = show;
        int v = show ? View.VISIBLE : View.GONE;
        top.setVisibility(v);
        bottom.setVisibility(v);
        playBtn.setVisibility(v);
        handler.removeCallbacks(autoHide);
        if (show) {
            refresh();
            handler.postDelayed(autoHide, 3500);
        }
    }

    private void refresh() {
        if (mp == null) return;
        playBtn.setText(mp.isPlaying() ? "❚❚" : "▶");
        if (!live && !dragging) {
            long pos = mp.getTime();
            timeView.setText(length > 0 ? clock(pos) + " / " + clock(length) : clock(pos));
            seek.setProgress(length > 0 ? (int) (pos * 1000 / length) : 0);
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        boolean down = event.getAction() == KeyEvent.ACTION_DOWN;
        if (mp == null) return super.dispatchKeyEvent(event);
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
