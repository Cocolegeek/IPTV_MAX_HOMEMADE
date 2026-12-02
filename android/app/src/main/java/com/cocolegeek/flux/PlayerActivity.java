package com.cocolegeek.flux;

import android.content.Intent;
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

/** Lecteur plein écran. Les adresses contiennent les identifiants : elles ne sont ni affichées ni journalisées. */
@OptIn(markerClass = UnstableApi.class)
public class PlayerActivity extends AppCompatActivity {
    private ExoPlayer player;
    private PlayerView view;
    private boolean live;
    private int index;
    private long position;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        live = getIntent().getBooleanExtra("live", false);
        index = saved != null ? saved.getInt("index") : getIntent().getIntExtra("index", 0);
        position = saved != null ? saved.getLong("position") : (long) (getIntent().getDoubleExtra("position", 0) * 1000);
        view = new PlayerView(this);
        view.setBackgroundColor(0xFF000000);
        view.setKeepContentOnPlayerReset(true);
        setContentView(view);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), view);
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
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
        view.setResizeMode("cover".equals(aspect) ? AspectRatioFrameLayout.RESIZE_MODE_ZOOM
                : "fill".equals(aspect) ? AspectRatioFrameLayout.RESIZE_MODE_FILL : AspectRatioFrameLayout.RESIZE_MODE_FIT);
        String[] urls = getIntent().getStringArrayExtra("urls");
        String[] titles = getIntent().getStringArrayExtra("titles");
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
                String message = "Flux indisponible (" + error.getErrorCodeName() + ")";
                Throwable cause = error.getCause();
                if (cause instanceof HttpDataSource.InvalidResponseCodeException) {
                    message = "Le serveur refuse la lecture (HTTP " + ((HttpDataSource.InvalidResponseCodeException) cause).responseCode + ")";
                }
                Toast.makeText(PlayerActivity.this, message, Toast.LENGTH_LONG).show();
                view.showController();
            }
        });
        view.setPlayer(player);
        player.setMediaItems(items, Math.max(0, Math.min(index, items.size() - 1)), live ? C.TIME_UNSET : position);
        player.prepare();
        player.play();
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int code = event.getKeyCode();
        boolean down = event.getAction() == KeyEvent.ACTION_DOWN;
        // En direct : haut/bas (ou CH+/CH-) changent de chaîne.
        if (live && player != null) {
            boolean hidden = !view.isControllerFullyVisible();
            boolean previous = code == KeyEvent.KEYCODE_CHANNEL_UP || (hidden && code == KeyEvent.KEYCODE_DPAD_UP);
            boolean next = code == KeyEvent.KEYCODE_CHANNEL_DOWN || (hidden && code == KeyEvent.KEYCODE_DPAD_DOWN);
            if (previous || next) {
                if (down && (previous ? player.hasPreviousMediaItem() : player.hasNextMediaItem())) {
                    if (previous) player.seekToPreviousMediaItem(); else player.seekToNextMediaItem();
                    player.prepare();
                }
                return true;
            }
        }
        if (code == KeyEvent.KEYCODE_BACK) {
            // Un premier Retour masque les contrôles, le suivant quitte la vidéo.
            if (view.isControllerFullyVisible()) {
                if (event.getAction() == KeyEvent.ACTION_UP) view.hideController();
                return true;
            }
            return super.dispatchKeyEvent(event);
        }
        return view.dispatchKeyEvent(event) || super.dispatchKeyEvent(event);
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
        if (player != null) {
            view.setPlayer(null);
            player.release();
            player = null;
        }
        super.onStop();
    }
}
