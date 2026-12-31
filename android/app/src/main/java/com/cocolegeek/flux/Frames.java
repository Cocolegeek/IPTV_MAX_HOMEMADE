package com.cocolegeek.flux;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.util.TreeMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Images d'aperçu d'un film pendant l'avance : une toutes les 10 secondes (« case »), gardées en mémoire tant que le film est ouvert.
 * - Le passage déjà regardé est photographié à l'écran, sans rien demander au serveur (`keep`).
 * - Le reste est demandé pendant l'avance seulement, une image à la fois : celle visée, puis les suivantes dans le sens du déplacement.
 * Un appui ne jette jamais l'image en route : elle est gardée et servira.
 */
final class Frames {
    static final long STEP = 10000;
    private static final int AHEAD = 6;

    interface Listener {
        void onFrame();
        void onFail(Throwable t);
    }

    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final TreeMap<Integer, byte[]> images = new TreeMap<>(); // JPEG d'une quinzaine de Ko : un film entier tient dans une dizaine de Mo
    private final Listener listener;
    private final int width;
    private volatile String uri = "";
    private volatile int want = -1, dir = 1, last;
    private volatile boolean active, running, dead;
    // Fil de travail seulement.
    private FrameGrabber grabber;
    private FrameSource source;
    private String opened = "";
    private int fails;

    Frames(int width, Listener listener) {
        this.width = width;
        this.listener = listener;
    }

    static int slot(long ms) { return (int) ((ms + STEP / 2) / STEP); }

    /** Film en cours ; un autre film repart de zéro (réponse : vrai). */
    boolean film(String u, long duration) {
        last = (int) (Math.max(0, duration - 2000) / STEP);
        if (u.equals(uri)) return false;
        synchronized (images) { images.clear(); }
        uri = u;
        return true;
    }

    boolean has(int s) { synchronized (images) { return images.containsKey(s); } }

    /** Case la plus proche déjà en mémoire ; -1 si elle est trop loin (plus d'un quinzième du film, 30 s au moins). */
    int near(int s) {
        synchronized (images) {
            Integer a = images.floorKey(s), b = images.ceilingKey(s);
            int r = a == null ? (b == null ? -1 : b) : b == null || s - a <= b - s ? a : b;
            return r >= 0 && Math.abs(r - s) <= Math.max(3, last / 15) ? r : -1;
        }
    }

    Bitmap image(int s) {
        byte[] b;
        synchronized (images) { b = images.get(s); }
        return b == null ? null : BitmapFactory.decodeByteArray(b, 0, b.length);
    }

    int clamp(long ms) { return Math.min(slot(ms), last); }

    /** Position visée par l'avance. */
    synchronized void aim(int s, int direction, String agent) {
        want = s;
        if (direction != 0) dir = direction;
        active = true;
        if (!running && !dead) { running = true; worker.execute(() -> work(agent)); }
    }

    boolean busy() { return active && running && want >= 0 && !has(want); }

    void pause() { active = false; }

    /** Lit la table du film à l'avance (rien n'est décodé) : la première avance n'attend plus. */
    void prepare(int s, String agent) {
        final String u = uri;
        if (dead) return;
        worker.execute(() -> {
            long t0 = android.os.SystemClock.uptimeMillis();
            try {
                open(u, agent);
                grabber.seek(s * STEP * 1000L);
                Log.i("FluxFrame", "préparé en " + (android.os.SystemClock.uptimeMillis() - t0) + " ms" + spent());
            } catch (Throwable t) { shut(); } finally { if (source != null) source.rest(); }
        });
    }

    /** Image prise à l'écran pendant la lecture. Une image noire (scène sombre, ou écran qui ne se laisse pas photographier) n'est pas gardée. */
    void keep(String u, int s, Bitmap b) {
        if (dead) return;
        worker.execute(() -> {
            int light = 0;
            for (int i = 1; i < 8; i++) for (int j = 1; j < 8; j++) {
                int c = b.getPixel(b.getWidth() * i / 8, b.getHeight() * j / 8);
                light = Math.max(light, Math.max((c >> 16) & 255, Math.max((c >> 8) & 255, c & 255)));
            }
            if (light > 40 && u.equals(uri)) put(s, b);
        });
    }

    private void put(int s, Bitmap b) {
        ByteArrayOutputStream o = new ByteArrayOutputStream(24 * 1024);
        b.compress(Bitmap.CompressFormat.JPEG, 82, o);
        synchronized (images) { images.put(s, o.toByteArray()); }
    }

    /** Prochaine case à charger ; -1 : plus rien, le travail s'arrête (même verrou que `aim`, pour ne perdre aucune demande). */
    private synchronized int next() {
        int w = want, d = dir;
        if (active && !dead) for (int k = 0; k <= AHEAD; k++) {
            int s = w + k * d;
            if (s >= 0 && s <= last && !has(s)) return s;
        }
        running = false;
        return -1;
    }

    private void work(String agent) {
        try {
            for (int s = next(); s >= 0; s = next()) {
                String u = uri;
                long t0 = android.os.SystemClock.uptimeMillis();
                try {
                    open(u, agent);
                    Bitmap b = grabber.at(s * STEP * 1000L);
                    fails = 0;
                    if (u.equals(uri)) put(s, b);
                    Log.i("FluxFrame", "chargée " + s * STEP / 1000 + " en " + (android.os.SystemClock.uptimeMillis() - t0) + " ms" + spent());
                    main.post(() -> { if (!dead) listener.onFrame(); });
                } catch (Throwable t) {
                    shut();
                    if (++fails >= 2) {
                        fails = 0;
                        synchronized (this) { active = false; running = false; }
                        main.post(() -> { if (!dead) listener.onFail(t); });
                        return;
                    }
                }
            }
        } finally {
            // Entre deux avances : ni connexion, ni décodeur.
            if (source != null) source.rest();
            if (grabber != null) grabber.rest();
        }
    }

    /** Ce que l'image a coûté au serveur, pour le journal. */
    private String spent() {
        if (source == null) return "";
        String s = ", " + source.calls + " demande(s), " + source.bytes / 1024 + " Ko, " + source.reads + " lectures";
        source.calls = source.reads = 0;
        source.bytes = 0;
        return s;
    }

    private void open(String u, String agent) throws java.io.IOException {
        if (grabber != null && u.equals(opened)) return;
        shut();
        source = new FrameSource(u, agent);
        grabber = new FrameGrabber(source, width);
        opened = u;
    }

    private void shut() {
        if (grabber != null) grabber.close();
        if (source != null) source.close();
        grabber = null;
        source = null;
        opened = "";
    }

    void release() {
        active = false;
        dead = true;
        worker.execute(this::shut);
        worker.shutdown();
    }
}
