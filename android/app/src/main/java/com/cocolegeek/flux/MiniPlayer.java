package com.cocolegeek.flux;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.graphics.Outline;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.TextureView;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewOutlineProvider;
import android.webkit.WebView;
import android.widget.FrameLayout;
import androidx.annotation.OptIn;
import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.VideoSize;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.exoplayer.ExoPlayer;
import androidx.media3.ui.AspectRatioFrameLayout;
import com.getcapacitor.PluginCall;

/**
 * Vignette de la page Chaînes (télévision) : la chaîne sélectionnée y joue avec le son. OK l'ouvre en plein écran et Retour l'y ramène :
 * c'est le même lecteur qui passe de l'un à l'autre (`take` / `give`), donc une seule connexion au serveur et aucun rechargement.
 * Tout se passe sur le fil principal.
 */
@OptIn(markerClass = UnstableApi.class)
final class MiniPlayer {
    private static final Handler handler = new Handler(Looper.getMainLooper());
    private static ExoPlayer player;
    private static String url = "", alt = "";
    private static int retries;
    private static FrameLayout box;
    private static AspectRatioFrameLayout frame;
    private static TextureView video;
    private static float radius;
    /** Lecteur rendu par le plein écran et non réclamé par la page : libéré, pour ne pas garder la connexion. */
    private static final Runnable unclaimed = MiniPlayer::stop;

    private static final Player.Listener events = new Player.Listener() {
        @Override
        public void onRenderedFirstFrame() { shown(); }

        @Override
        public void onVideoSizeChanged(VideoSize s) { ratio(s); }

        @Override
        public void onPlaybackStateChanged(int state) {
            if (state == Player.STATE_READY) retries = 0;
        }

        @Override
        public void onPlayerError(PlaybackException e) {
            if (e.errorCode == PlaybackException.ERROR_CODE_BEHIND_LIVE_WINDOW) {
                player.seekToDefaultPosition();
                player.prepare();
            } else if (!alt.isEmpty()) {
                // Comme en plein écran : l'autre format de la même chaîne, une fois.
                player.setMediaItem(MediaItem.fromUri(alt));
                alt = "";
                player.prepare();
            } else if (retries++ < 1) {
                handler.postDelayed(again, 1500);
            } else {
                stop();
                NativePlayerPlugin.miniState("off");
            }
        }
    };
    private static final Runnable again = () -> { if (player != null) player.prepare(); };

    /** Même chaîne, qu'elle soit en HLS ou en MPEG-TS. */
    private static String key(String u) { return u == null ? "" : u.replaceFirst("\\.(m3u8|ts)$", ""); }

    static void start(Activity a, WebView web, PluginCall c) {
        if (a.isFinishing()) return;
        handler.removeCallbacks(unclaimed);
        place(a, web, c);
        String u = c.getString("url", "");
        if (player != null && key(u).equals(key(url))) {
            // Déjà en cours : déplacée, ou de retour du plein écran.
            player.removeListener(events);
            player.addListener(events);
            player.setVideoTextureView(video);
            ratio(player.getVideoSize());
            if (player.getPlaybackState() == Player.STATE_READY) shown();
            return;
        }
        release();
        url = u;
        alt = c.getString("alt", "");
        retries = 0;
        box.setAlpha(0.01f);
        player = PlayerActivity.createExo(a.getApplicationContext(), true, c.getString("userAgent"), Math.max(10, c.getInt("buffer", 15)) * 1000);
        int max = c.getInt("maxQuality", 0);
        if (max > 0) player.setTrackSelectionParameters(player.getTrackSelectionParameters().buildUpon().setMaxVideoSize(Integer.MAX_VALUE, max).build());
        player.addListener(events);
        player.setVideoTextureView(video);
        player.setMediaItem(MediaItem.fromUri(u));
        player.prepare();
        player.play();
    }

    private static void place(Context a, WebView web, PluginCall c) {
        ViewGroup host = (ViewGroup) web.getParent();
        if (box == null || box.getParent() != host) {
            if (box != null && box.getParent() != null) ((ViewGroup) box.getParent()).removeView(box);
            box = new FrameLayout(a);
            box.setBackgroundColor(Color.BLACK);
            box.setClipToOutline(true);
            box.setOutlineProvider(new ViewOutlineProvider() {
                @Override
                public void getOutline(View v, Outline o) { o.setRoundRect(0, 0, v.getWidth(), v.getHeight(), radius); }
            });
            frame = new AspectRatioFrameLayout(a);
            video = new TextureView(a);
            frame.addView(video, new FrameLayout.LayoutParams(-1, -1));
            box.addView(frame, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER));
            box.setAlpha(0.01f);
            host.addView(box);
        }
        float k = web.getWidth() / Math.max(1f, num(c, "vw"));
        radius = num(c, "r") * k;
        ViewGroup.LayoutParams lp = box.getLayoutParams();
        lp.width = Math.round(num(c, "w") * k);
        lp.height = Math.round(num(c, "h") * k);
        box.setLayoutParams(lp);
        box.setTranslationX(web.getLeft() + num(c, "x") * k);
        box.setTranslationY(web.getTop() + num(c, "y") * k);
        box.invalidateOutline();
        box.setVisibility(View.VISIBLE);
    }

    private static float num(PluginCall c, String name) {
        Double d = c.getDouble(name);
        return d == null ? 0 : d.floatValue();
    }

    private static void ratio(VideoSize s) {
        if (frame != null && s.width > 0 && s.height > 0) frame.setAspectRatio(s.width * s.pixelWidthHeightRatio / s.height);
    }

    private static void shown() {
        if (player == null || box == null) return;
        box.animate().alpha(1f).setDuration(180).start();
        NativePlayerPlugin.miniState("on");
    }

    /** Le plein écran reprend la chaîne `u` si c'est bien elle qui joue ; sinon null. L'image reste en place jusqu'à ce qu'il la recouvre. */
    static ExoPlayer take(String u) {
        ExoPlayer p = player;
        if (p == null || !key(u).equals(key(url)) || p.getPlayerError() != null) return null;
        handler.removeCallbacks(again);
        handler.removeCallbacks(unclaimed);
        p.removeListener(events);
        player = null;
        return p;
    }

    /** Fermeture du plein écran : le lecteur attend ici, sans se couper, que la page dise où l'afficher. */
    static void give(ExoPlayer p) {
        release();
        MediaItem now = p.getCurrentMediaItem();
        url = now != null && now.localConfiguration != null ? now.localConfiguration.uri.toString() : "";
        alt = "";
        retries = 0;
        int i = p.getCurrentMediaItemIndex(), n = p.getMediaItemCount();
        if (i + 1 < n) p.removeMediaItems(i + 1, n);
        if (i > 0) p.removeMediaItems(0, i);
        player = p;
        if (box != null) {
            box.animate().cancel();
            box.setAlpha(0.01f);
            box.setVisibility(View.VISIBLE);
            p.setVideoTextureView(video);
        }
        p.play();
        handler.postDelayed(unclaimed, 5000);
    }

    private static void release() {
        handler.removeCallbacks(again);
        handler.removeCallbacks(unclaimed);
        if (player == null) return;
        player.removeListener(events);
        player.release();
        player = null;
    }

    static void stop() {
        release();
        url = "";
        if (box == null) return;
        box.animate().cancel();
        box.setVisibility(View.GONE);
        if (box.getParent() != null) ((ViewGroup) box.getParent()).removeView(box);
        box = null;
        frame = null;
        video = null;
    }
}
