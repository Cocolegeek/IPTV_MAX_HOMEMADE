package com.cocolegeek.flux;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import java.io.ByteArrayOutputStream;
import java.util.ArrayDeque;
import java.util.LinkedHashMap;
import java.util.TreeMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Images d'aperçu d'un film pendant l'avance : une toutes les 10 secondes (« case »), gardées en mémoire tant que le film est ouvert.
 * - Le passage déjà regardé est photographié à l'écran, sans rien demander au serveur (`keep`).
 * - Pendant la lecture, quand la vidéo a de l'avance (`fill`), de petits lots préparent les deux minutes qui suivent et une trentaine d'images
 *   réparties sur tout le film : l'aperçu est là dès l'appui, même en avance rapide.
 * - Pendant l'avance : celle visée d'abord, puis les suivantes dans le sens du déplacement, une image à la fois.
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
    private final LinkedHashMap<Integer, byte[]> samples = new LinkedHashMap<>(); // mode léger : images clés gardées compressées, décodées à l'avance seulement
    private int sampleBytes;
    private final ArrayDeque<Integer> plan = new ArrayDeque<>(); // lot préparé pendant la lecture
    private final Listener listener;
    private final int width;
    private volatile String uri = "";
    private volatile int want = -1, dir = 1, last;
    private volatile boolean active, running, dead, light;
    private volatile int fillFails;
    private long filledAt;
    // Fil de travail seulement.
    private FrameGrabber grabber;
    private FrameSource source;
    private String opened = "";
    private int fails;
    private long pace;

    Frames(int width, Listener listener) {
        this.width = width;
        this.listener = listener;
    }

    static int slot(long ms) { return (int) ((ms + STEP / 2) / STEP); }

    /** Film en cours ; un autre film repart de zéro (réponse : vrai). */
    boolean film(String u, long duration) {
        last = (int) (Math.max(0, duration - 2000) / STEP);
        if (u.equals(uri)) return false;
        synchronized (images) { images.clear(); samples.clear(); sampleBytes = 0; }
        synchronized (this) { plan.clear(); }
        fillFails = 0;
        filledAt = 0;
        light = false;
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
        plan.clear();
        notifyAll();
        if (!running && !dead) { running = true; worker.execute(() -> work(agent)); }
    }

    /** Un lot est en préparation pendant la lecture. */
    boolean filling() { return running && !active; }

    /** Le décodage d'avance gêne la lecture : les images sont désormais seulement téléchargées, et décodées à l'avance. Réponse : vrai si c'est nouveau. */
    boolean light() { boolean was = light; light = true; return !was; }

    private boolean ready(int s) { synchronized (images) { return images.containsKey(s) || samples.containsKey(s); } }

    /** Pendant la lecture, autour de la case `p` : prépare un petit lot si besoin, toutes les 6 s au plus. */
    synchronized void fill(int p, String agent) {
        long now = android.os.SystemClock.uptimeMillis();
        if (running || active || dead || fillFails > 1 || (filledAt > 0 && now - filledAt < 6000)) return;
        plan.clear();
        boolean near = false;
        for (int k = 1; k <= 4; k++) near |= p + k <= last && !ready(p + k);
        int wide = Math.max(6, (last + 9) / 10), gap = Math.max(6, (last + 29) / 30);
        // Dans l'ordre : juste devant, une dizaine d'images sur tout le film (le doigt peut aller partout), la suite, puis des images plus serrées.
        if (near) for (int k = 1; k <= 5; k++) add(p + k);
        for (int s = wide / 2; s <= last; s += wide) add(s);
        if (near) { add(p - 1); for (int k = 6; k <= 12; k++) add(p + k); }
        for (int s = gap; s <= last; s += gap) add(s);
        while (plan.size() > (near ? 16 : 6)) plan.removeLast();
        if (plan.isEmpty()) return;
        running = true;
        worker.execute(() -> work(agent));
    }

    private void add(int s) { if (s >= 0 && s <= last && !ready(s) && !plan.contains(s)) plan.add(s); }

    boolean busy() { return active && running && want >= 0 && !has(want); }

    /** Fin de l'avance, ou lecture qui manque de réserve : plus rien n'est demandé. */
    synchronized void pause() { active = false; plan.clear(); notifyAll(); }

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

    private void hold(String u, int s, byte[] data) {
        synchronized (images) {
            if (!u.equals(uri)) return;
            samples.put(s, data);
            sampleBytes += data.length;
            java.util.Iterator<byte[]> old = samples.values().iterator();
            while (sampleBytes > 24 << 20 && old.hasNext()) { sampleBytes -= old.next().length; old.remove(); }
        }
    }

    private void put(int s, Bitmap b) {
        ByteArrayOutputStream o = new ByteArrayOutputStream(24 * 1024);
        b.compress(Bitmap.CompressFormat.JPEG, 82, o);
        synchronized (images) { images.put(s, o.toByteArray()); }
    }

    /**
     * Prochaine case à charger ; -1 : plus rien, le travail s'arrête (même verrou que `aim`, pour ne perdre aucune demande).
     * Pendant une avance, le décodeur reste prêt 3 s entre deux appuis.
     */
    private synchronized int next() {
        long until = android.os.SystemClock.uptimeMillis() + 3000;
        while (!dead) {
            if (!active) {
                if (plan.isEmpty()) break;
                if (pace == 0) return plan.poll();
                long p = pace; // préparation : autant de repos que de travail, pour que la lecture ne sente rien (une avance l'interrompt)
                pace = 0;
                try { wait(p); } catch (InterruptedException e) { break; }
                continue;
            }
            int w = want, d = dir;
            for (int k = 0; k <= AHEAD; k++) {
                int s = w + k * d;
                if (s >= 0 && s <= last && !has(s)) return s;
            }
            if (w - d >= 0 && w - d <= last && !has(w - d)) return w - d;
            synchronized (images) { // mode léger : le reste est déjà là, à décoder seulement (le plus proche d'abord)
                int best = -1;
                for (int s : samples.keySet()) if (best < 0 || Math.abs(s - w) < Math.abs(best - w)) best = s;
                if (best >= 0) return best;
            }
            long left = until - android.os.SystemClock.uptimeMillis();
            if (left <= 0) break;
            if (source != null) source.rest();
            try { wait(left); } catch (InterruptedException e) { break; }
        }
        running = false;
        filledAt = android.os.SystemClock.uptimeMillis();
        return -1;
    }

    private void work(String agent) {
        try {
            for (int s = next(); s >= 0; s = next()) {
                if (has(s)) continue;
                String u = uri;
                boolean ahead = !active;
                long t0 = android.os.SystemClock.uptimeMillis();
                android.os.Process.setThreadPriority(ahead ? 5 : android.os.Process.THREAD_PRIORITY_DEFAULT);
                try {
                    byte[] data;
                    synchronized (images) {
                        data = samples.remove(s);
                        if (data != null) sampleBytes -= data.length;
                    }
                    open(u, agent);
                    if (data == null) data = grabber.read(s * STEP * 1000L);
                    boolean raw = ahead && light && !active;
                    if (!raw) try {
                        Bitmap b = grabber.decode(data);
                        if (u.equals(uri)) put(s, b);
                    } catch (Throwable t) {
                        if (!ahead) throw t;
                        // Pas de second décodeur pendant la lecture (4K) : l'image reste compressée jusqu'à l'avance.
                        Log.i("FluxFrame", "mode léger : " + t);
                        light = raw = true;
                    }
                    if (raw) {
                        grabber.rest();
                        hold(u, s, data);
                    }
                    fails = 0;
                    pace = ahead ? Math.max(200, Math.min(1000, android.os.SystemClock.uptimeMillis() - t0)) : 0;
                    Log.i("FluxFrame", (raw ? "gardée " : ahead ? "préparée " : "chargée ") + s * STEP / 1000 + " en " + (android.os.SystemClock.uptimeMillis() - t0) + " ms" + spent());
                    main.post(() -> { if (!dead) listener.onFrame(); });
                } catch (Throwable t) {
                    shut();
                    Log.i("FluxFrame", "échec " + s * STEP / 1000 + " " + t);
                    if (ahead) {
                        // Préparation refusée (serveur ou décodeur occupé) : on n'insiste pas, l'avance elle-même essaiera.
                        fillFails++;
                        synchronized (this) { plan.clear(); }
                    } else if (++fails >= 2) {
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
        synchronized (this) {
            active = false;
            dead = true;
            notifyAll();
        }
        worker.execute(this::shut);
        worker.shutdown();
    }
}
