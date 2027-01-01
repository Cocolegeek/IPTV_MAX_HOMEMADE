package com.cocolegeek.flux;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import androidx.annotation.OptIn;
import androidx.media3.common.MediaItem;
import androidx.media3.common.PlaybackException;
import androidx.media3.common.Player;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.database.StandaloneDatabaseProvider;
import androidx.media3.datasource.DataSource;
import androidx.media3.datasource.cache.CacheDataSource;
import androidx.media3.datasource.cache.LeastRecentlyUsedCacheEvictor;
import androidx.media3.datasource.cache.SimpleCache;
import androidx.media3.exoplayer.DefaultLoadControl;
import androidx.media3.exoplayer.ExoPlayer;
import java.io.File;

/**
 * Début d'un film ou d'un épisode chargé pendant que sa fiche est affichée (ou l'endroit où le reprendre) : un lecteur muet et sans image lit
 * les premières secondes, qui restent dans un petit cache sur l'appareil, puis rend la connexion. Le vrai lecteur démarre sur ce cache.
 * Une seule vidéo à la fois, en Wi-Fi ou par câble seulement. Tout depuis le fil principal. Voir src/ahead.js.
 */
@OptIn(markerClass = UnstableApi.class)
final class Ahead {
    private static final int AHEAD_MS = 15000, MAX_BYTES = 32 * 1024 * 1024, GIVE_UP_MS = 30000;
    private static final long DISK = 128L * 1024 * 1024;
    private static final Handler ui = new Handler(Looper.getMainLooper());
    private static SimpleCache cache;
    private static ExoPlayer loader;
    private static Runnable done;
    private static String url; // dernière vidéo chargée d'avance
    private static long at, since;
    private static long last; // avance à la mesure précédente
    private static int idle;
    private static boolean full;

    private Ahead() { }

    private static SimpleCache cache(Context app) {
        if (cache == null) cache = new SimpleCache(new File(app.getCacheDir(), "debut"), new LeastRecentlyUsedCacheEvictor(DISK), new StandaloneDatabaseProvider(app));
        return cache;
    }

    /** Wi-Fi ou câble, sans limite de données (un partage de connexion est exclu). */
    private static boolean freeNetwork(Context app) {
        ConnectivityManager cm = (ConnectivityManager) app.getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkCapabilities n = cm == null ? null : cm.getNetworkCapabilities(cm.getActiveNetwork());
        return n != null && !cm.isActiveNetworkMetered() && !n.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR);
    }

    /** `then` est appelé une fois, quand plus rien ne se charge. */
    static void start(Context app, String uri, long position, String agent, Runnable then) {
        stop();
        if (!freeNetwork(app)) { Log.i("FluxAhead", "pas de Wi-Fi"); then.run(); return; }
        if (full && uri.equals(url) && Math.abs(position - at) < 1000) { then.run(); return; }
        url = uri;
        at = position;
        full = false;
        last = idle = 0;
        since = SystemClock.uptimeMillis();
        done = then;
        try {
            DataSource.Factory source = new CacheDataSource.Factory().setCache(cache(app))
                    .setUpstreamDataSourceFactory(PlayerActivity.http(agent)).setFlags(CacheDataSource.FLAG_IGNORE_CACHE_ON_ERROR);
            loader = new ExoPlayer.Builder(app)
                    .setLoadControl(new DefaultLoadControl.Builder().setBufferDurationsMs(AHEAD_MS, AHEAD_MS, 2500, 5000).setTargetBufferBytes(MAX_BYTES).build())
                    .setMediaSourceFactory(PlayerActivity.sources(app, source, 1))
                    .build();
            loader.setVolume(0);
            loader.addListener(new Player.Listener() {
                @Override
                public void onPlayerError(PlaybackException e) {
                    Log.i("FluxAhead", "abandonné : " + e.getErrorCodeName());
                    stop();
                    url = null;
                }
            });
            loader.setMediaItem(MediaItem.fromUri(uri), position);
            loader.prepare();
            ui.postDelayed(watch, 250);
        } catch (RuntimeException e) {
            Log.i("FluxAhead", "impossible : " + e);
            stop();
            url = null;
        }
    }

    private static final Runnable watch = new Runnable() {
        @Override
        public void run() {
            if (loader == null) return;
            long got = loader.getTotalBufferedDuration(), spent = SystemClock.uptimeMillis() - since;
            // Plafond de mémoire atteint (film très lourd) ou fin de la vidéo : plus rien n'arrive depuis 1 s. Une seule mesure ne suffit pas, `isLoading` retombe un instant à chaque Mo.
            idle = got > last || loader.isLoading() ? 0 : idle + 1;
            last = got;
            if (got >= AHEAD_MS - 1000 || (got > 0 && idle >= 4)) {
                full = true;
                Log.i("FluxAhead", "prêt : " + got / 1000 + " s à partir de " + at / 1000 + " s, en " + spent + " ms");
                stop();
            } else if (spent > GIVE_UP_MS) stop();
            else ui.postDelayed(this, 250);
        }
    };

    /** Arrête le chargement et rend la connexion au serveur ; ce qui est déjà reçu sert quand même. */
    static void stop() {
        ui.removeCallbacks(watch);
        ExoPlayer p = loader;
        loader = null;
        if (p != null) {
            if (!full) Log.i("FluxAhead", "arrêté après " + (SystemClock.uptimeMillis() - since) + " ms");
            p.release();
        }
        Runnable then = done;
        done = null;
        if (then != null) then.run();
    }

    /** Lecture en échec : le prochain essai repart du serveur. */
    static void forget() {
        url = null;
        full = false;
    }

    /** Source du vrai lecteur : ce qui est déjà sur l'appareil, puis le serveur. Rien n'y est ajouté pendant la lecture. */
    static DataSource.Factory reading(Context app, String[] urls, DataSource.Factory http) {
        if (url == null || cache == null) return http;
        for (String u : urls) {
            if (url.equals(u)) return new CacheDataSource.Factory().setCache(cache).setUpstreamDataSourceFactory(http)
                    .setCacheWriteDataSinkFactory(null).setFlags(CacheDataSource.FLAG_IGNORE_CACHE_ON_ERROR);
        }
        return http;
    }
}
