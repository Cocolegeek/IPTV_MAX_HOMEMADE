package com.cocolegeek.flux;

import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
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
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.media3.common.PlaybackParameters;
import java.util.Locale;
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
import androidx.media3.common.util.UnstableApi;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.datasource.HttpDataSource;
import androidx.media3.exoplayer.DefaultLoadControl;
import androidx.media3.exoplayer.DefaultRenderersFactory;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;
import androidx.media3.ui.AspectRatioFrameLayout;
import androidx.media3.ui.PlayerView;
import java.util.ArrayList;
import java.util.List;

/** Lecteur plein écran : interface épurée, gestes (tactile) et télécommande (TV). Les adresses ne sont ni affichées ni journalisées. */
@OptIn(markerClass = UnstableApi.class)
public class PlayerActivity extends AppCompatActivity {
    private static final int RED = 0xFFE5322D;
    private ExoPlayer player;
    private PlayerView view;
    private boolean live;
    private int index;
    private long position;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private FrameLayout root;
    private View top;
    private View bottom;
    private TextView titleView;
    private TextView timeView;
    private TextView durView;
    private TextView liveBadge;
    private TextView centerBtn;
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
    private String[] alts;
    private final java.util.Set<Integer> retried = new java.util.HashSet<>();

    private final Runnable tick = new Runnable() {
        @Override
        public void run() {
            refresh();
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

    /** Barre de progression : fine, rouge, avec zone déjà chargée et poignée. */
    private static class Bar extends View {
        float frac;
        float buffered;
        boolean big;
        final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        final RectF rect = new RectF();

        Bar(Context c) {
            super(c);
        }

        @Override
        protected void onDraw(Canvas canvas) {
            float d = getResources().getDisplayMetrics().density;
            float w = getWidth();
            float cy = getHeight() / 2f;
            float h = (big ? 6 : 4) * d / 2f;
            paint.setColor(0x44FFFFFF);
            rect.set(0, cy - h, w, cy + h);
            canvas.drawRoundRect(rect, h, h, paint);
            paint.setColor(0x66FFFFFF);
            rect.set(0, cy - h, w * buffered, cy + h);
            canvas.drawRoundRect(rect, h, h, paint);
            paint.setColor(RED);
            rect.set(0, cy - h, w * frac, cy + h);
            canvas.drawRoundRect(rect, h, h, paint);
            paint.setColor(Color.WHITE);
            canvas.drawCircle(Math.max(h, Math.min(w - h, w * frac)), cy, (big ? 9 : 6.5f) * d, paint);
        }
    }

    private void buildUi() {
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        view = new PlayerView(this);
        view.setBackgroundColor(Color.BLACK);
        view.setUseController(false);
        view.setKeepContentOnPlayerReset(true);
        root.addView(view, new FrameLayout.LayoutParams(-1, -1));

        spinner = new ProgressBar(this);
        spinner.setIndeterminate(true);
        spinner.getIndeterminateDrawable().setColorFilter(RED, android.graphics.PorterDuff.Mode.SRC_IN);
        FrameLayout.LayoutParams sp = new FrameLayout.LayoutParams(dp(54), dp(54), Gravity.CENTER);
        root.addView(spinner, sp);

        // Haut : retour + titre
        FrameLayout t = new FrameLayout(this);
        t.setBackground(fade(true));
        t.setPadding(dp(24), dp(16), dp(24), dp(40));
        TextView back = text(28, Color.WHITE, false);
        back.setText("‹");
        back.setGravity(Gravity.CENTER);
        back.setOnClickListener(v -> finish());
        t.addView(back, new FrameLayout.LayoutParams(dp(44), dp(44), Gravity.START | Gravity.CENTER_VERTICAL));
        titleView = text(18, Color.WHITE, true);
        titleView.setSingleLine(true);
        titleView.setEllipsize(android.text.TextUtils.TruncateAt.END);
        FrameLayout.LayoutParams tp = new FrameLayout.LayoutParams(-1, -2, Gravity.CENTER_VERTICAL);
        tp.leftMargin = dp(56);
        tp.rightMargin = dp(56);
        t.addView(titleView, tp);
        top = t;
        root.addView(top, new FrameLayout.LayoutParams(-1, -2, Gravity.TOP));

        // Centre : lecture / pause
        centerBtn = text(40, Color.WHITE, false);
        centerBtn.setGravity(Gravity.CENTER);
        GradientDrawable disc = new GradientDrawable();
        disc.setShape(GradientDrawable.OVAL);
        disc.setColor(0x66000000);
        centerBtn.setBackground(disc);
        centerBtn.setOnClickListener(v -> {
            toggle();
            showControls(true);
        });
        root.addView(centerBtn, new FrameLayout.LayoutParams(dp(84), dp(84), Gravity.CENTER));

        // Bas : barre + temps
        FrameLayout b = new FrameLayout(this);
        b.setBackground(fade(false));
        b.setPadding(dp(28), dp(48), dp(28), dp(18));
        bar = new Bar(this);
        FrameLayout.LayoutParams bp = new FrameLayout.LayoutParams(-1, dp(28), Gravity.TOP);
        bp.topMargin = dp(8);
        b.addView(bar, bp);
        timeView = text(13, Color.WHITE, false);
        FrameLayout.LayoutParams l = new FrameLayout.LayoutParams(-2, -2, Gravity.START | Gravity.BOTTOM);
        b.addView(timeView, l);
        durView = text(13, 0xCCFFFFFF, false);
        b.addView(durView, new FrameLayout.LayoutParams(-2, -2, Gravity.END | Gravity.BOTTOM));
        liveBadge = text(12, Color.WHITE, true);
        liveBadge.setText("● EN DIRECT");
        liveBadge.setTextColor(RED);
        b.addView(liveBadge, new FrameLayout.LayoutParams(-2, -2, Gravity.START | Gravity.BOTTOM));
        bottom = b;
        root.addView(bottom, new FrameLayout.LayoutParams(-1, -2, Gravity.BOTTOM));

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

        if (live) {
            timeView.setVisibility(View.GONE);
            durView.setVisibility(View.GONE);
            bar.setVisibility(View.INVISIBLE);
        } else {
            liveBadge.setVisibility(View.GONE);
        }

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
                if (live || (x > 0.33f && x < 0.67f)) {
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
            if (action == MotionEvent.ACTION_DOWN) {
                scaling = false;
                mode = 0;
                float y = e.getY();
                if (controls && !live && y > root.getHeight() - dp(96) && player != null && player.getDuration() != C.TIME_UNSET) {
                    mode = 4;
                    bar.big = true;
                }
            }
            if (mode == 4) {
                float f = Math.max(0, Math.min(1, (e.getX() - dp(28)) / Math.max(1, root.getWidth() - dp(56))));
                seekTo = (long) (f * player.getDuration());
                bar.frac = f;
                bar.invalidate();
                timeView.setText(clock(seekTo));
                if (action == MotionEvent.ACTION_UP) player.seekTo(seekTo);
                if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                    mode = 0;
                    bar.big = false;
                    showControls(true);
                }
                return true;
            }
            pinch.onTouchEvent(e);
            taps.onTouchEvent(e);
            if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                if (mode == 1 && player != null && action == MotionEvent.ACTION_UP) player.seekTo(seekTo);
                if (fast && player != null) player.setPlaybackParameters(PlaybackParameters.DEFAULT);
                fast = false;
                mode = 0;
                handler.removeCallbacks(hudHide);
                handler.postDelayed(hudHide, 500);
            }
            return true;
        });
        setContentView(root);
    }

    private void zoom(boolean on) {
        zoomed = on;
        view.setResizeMode(on ? AspectRatioFrameLayout.RESIZE_MODE_ZOOM : AspectRatioFrameLayout.RESIZE_MODE_FIT);
        say(on ? "Plein écran rempli" : "Image entière");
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

    private void toggle() {
        if (player == null) return;
        if (player.isPlaying() || player.getPlayWhenReady()) player.pause(); else player.play();
        refresh();
    }

    private void skip(long ms) {
        if (player == null || live) return;
        long dur = player.getDuration();
        long target = Math.max(0, player.getCurrentPosition() + ms);
        if (dur != C.TIME_UNSET) target = Math.min(target, Math.max(0, dur - 1000));
        player.seekTo(target);
        say((ms < 0 ? "⏪  −" : "+") + Math.abs(ms / 1000) + " s" + (ms < 0 ? "" : "  ⏩"));
        refresh();
    }

    private void showControls(boolean show) {
        controls = show;
        int v = show ? View.VISIBLE : View.GONE;
        top.setVisibility(v);
        bottom.setVisibility(v);
        centerBtn.setVisibility(v);
        handler.removeCallbacks(autoHide);
        if (show) {
            refresh();
            handler.postDelayed(autoHide, 3500);
        }
    }

    private void refresh() {
        if (player == null) return;
        boolean playing = player.getPlayWhenReady();
        centerBtn.setText(playing ? "❚❚" : "▶");
        boolean loading = player.getPlaybackState() == Player.STATE_BUFFERING;
        spinner.setVisibility(loading ? View.VISIBLE : View.GONE);
        CharSequence title = player.getMediaMetadata().getTitle();
        if (title != null) titleView.setText(title);
        if (!live && mode != 4) {
            long dur = player.getDuration();
            long pos = player.getCurrentPosition();
            timeView.setText(clock(pos));
            durView.setText(dur == C.TIME_UNSET ? "" : clock(dur));
            bar.frac = dur == C.TIME_UNSET || dur <= 0 ? 0 : Math.min(1f, pos / (float) dur);
            bar.buffered = dur == C.TIME_UNSET || dur <= 0 ? 0 : Math.min(1f, player.getBufferedPosition() / (float) dur);
            bar.invalidate();
        }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        live = getIntent().getBooleanExtra("live", false);
        index = saved != null ? saved.getInt("index") : getIntent().getIntExtra("index", 0);
        position = saved != null ? saved.getLong("position") : (long) (getIntent().getDoubleExtra("position", 0) * 1000);
        buildUi();
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), root);
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
        showControls(true);
    }

    @Override
    protected void onStart() {
        super.onStart();
        DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory().setAllowCrossProtocolRedirects(true);
        String agent = getIntent().getStringExtra("userAgent");
        if (agent != null) http.setUserAgent(agent);
        int buffer = Math.max(10, getIntent().getIntExtra("buffer", 30)) * 1000;
        // Décodeur FFmpeg en secours pour les sons que l'appareil ne sait pas lire (AC3, E-AC3, DTS…).
        DefaultRenderersFactory renderers = new DefaultRenderersFactory(this)
                .setExtensionRendererMode(DefaultRenderersFactory.EXTENSION_RENDERER_MODE_ON)
                .setEnableDecoderFallback(true);
        player = new ExoPlayer.Builder(this, renderers)
                .setAudioAttributes(AudioAttributes.DEFAULT, true)
                .setHandleAudioBecomingNoisy(true)
                .setLoadControl(new DefaultLoadControl.Builder().setBufferDurationsMs(buffer, buffer * 2, 2500, 5000).build())
                .setMediaSourceFactory(new DefaultMediaSourceFactory(this).setDataSourceFactory(http))
                .setSeekBackIncrementMs(10000)
                .setSeekForwardIncrementMs(10000)
                .build();
        int maxQuality = getIntent().getIntExtra("maxQuality", 0);
        if (maxQuality > 0) {
            player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                    .setMaxVideoSize(Integer.MAX_VALUE, maxQuality).build());
        }
        String aspect = getIntent().getStringExtra("aspect");
        zoomed = "cover".equals(aspect);
        view.setResizeMode(zoomed ? AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                : "fill".equals(aspect) ? AspectRatioFrameLayout.RESIZE_MODE_FILL : AspectRatioFrameLayout.RESIZE_MODE_FIT);
        String[] urls = getIntent().getStringArrayExtra("urls");
        String[] titles = getIntent().getStringArrayExtra("titles");
        alts = getIntent().getStringArrayExtra("alts");
        List<MediaItem> items = new ArrayList<>();
        for (int i = 0; i < urls.length; i++) {
            String title = titles != null && i < titles.length ? titles[i] : "";
            items.add(new MediaItem.Builder().setUri(urls[i])
                    .setMediaMetadata(new MediaMetadata.Builder().setTitle(title).build()).build());
        }
        player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon()
                .setPreferredAudioLanguages("fr", "fra", "fre").build());
        player.setPauseAtEndOfMediaItems(!getIntent().getBooleanExtra("autoNext", true));
        player.addListener(new Player.Listener() {
            @Override
            public void onPlayerError(PlaybackException error) {
                // Direct : si le format rapide (MPEG-TS) échoue, on retente une fois la même chaîne en HLS.
                int at = player.getCurrentMediaItemIndex();
                if (live && alts != null && at < alts.length && !alts[at].isEmpty() && retried.add(at)) {
                    MediaItem old = player.getCurrentMediaItem();
                    player.replaceMediaItem(at, new MediaItem.Builder().setUri(alts[at]).setMediaMetadata(old.mediaMetadata).build());
                    player.seekToDefaultPosition(at);
                    player.prepare();
                    player.play();
                    return;
                }
                String message = "Flux indisponible (" + error.getErrorCodeName() + ")";
                Throwable cause = error.getCause();
                if (cause instanceof HttpDataSource.InvalidResponseCodeException) {
                    message = "Le serveur refuse la lecture (HTTP " + ((HttpDataSource.InvalidResponseCodeException) cause).responseCode + ")";
                }
                Toast.makeText(PlayerActivity.this, message, Toast.LENGTH_LONG).show();
                showControls(true);
            }

            @Override
            public void onPlaybackStateChanged(int state) {
                refresh();
            }

            @Override
            public void onIsPlayingChanged(boolean playing) {
                showControls(controls || !playing);
            }

            @Override
            public void onMediaItemTransition(MediaItem item, int reason) {
                refresh();
                if (live) showControls(true);
            }
        });
        view.setPlayer(player);
        player.setMediaItems(items, Math.max(0, Math.min(index, items.size() - 1)), live ? C.TIME_UNSET : position);
        player.prepare();
        player.play();
        handler.post(tick);
    }

    private boolean channel(boolean previous, boolean down) {
        if (down && (previous ? player.hasPreviousMediaItem() : player.hasNextMediaItem())) {
            if (previous) player.seekToPreviousMediaItem(); else player.seekToNextMediaItem();
            player.prepare();
        }
        return true;
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        boolean down = event.getAction() == KeyEvent.ACTION_DOWN;
        if (player == null) return super.dispatchKeyEvent(event);
        if (code == KeyEvent.KEYCODE_BACK) {
            // Un premier Retour masque les contrôles, le suivant quitte la vidéo.
            if (controls) {
                if (!down) showControls(false);
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        // En direct : haut/bas (ou CH+/CH-) changent de chaîne.
        if (live) {
            if (code == KeyEvent.KEYCODE_CHANNEL_UP || code == KeyEvent.KEYCODE_DPAD_UP || code == KeyEvent.KEYCODE_MEDIA_PREVIOUS) return channel(true, down);
            if (code == KeyEvent.KEYCODE_CHANNEL_DOWN || code == KeyEvent.KEYCODE_DPAD_DOWN || code == KeyEvent.KEYCODE_MEDIA_NEXT) return channel(false, down);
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

    private void remember() {
        if (player == null) return;
        index = player.getCurrentMediaItemIndex();
        position = player.getCurrentPosition();
    }

    @Override
    public void finish() {
        remember();
        long duration = player == null ? C.TIME_UNSET : player.getDuration();
        setResult(RESULT_OK, new Intent()
                .putExtra("index", index)
                .putExtra("position", position / 1000.0)
                .putExtra("duration", duration == C.TIME_UNSET ? 0 : duration / 1000.0));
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
    protected void onStop() {
        // Libère la connexion au serveur (abonnements limités à un flux).
        remember();
        handler.removeCallbacksAndMessages(null);
        if (player != null) {
            view.setPlayer(null);
            player.release();
            player = null;
        }
        super.onStop();
    }
}
