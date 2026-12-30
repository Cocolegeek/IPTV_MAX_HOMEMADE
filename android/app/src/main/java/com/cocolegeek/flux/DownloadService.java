package com.cocolegeek.flux;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.net.ConnectivityManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Téléchargements de films et d'épisodes au premier plan : ils continuent application fermée, avec une notification de progression.
 * Fichiers dans l'espace privé de l'application ; « .part » grandit et se reprend (en-tête Range), puis prend son nom définitif.
 */
public class DownloadService extends Service {
    static final class Job {
        final String key, url, ua, ext, title, poster;
        volatile long done, total;
        volatile boolean stop, active, again; // again : reprise demandée pendant que la pause s'achève
        volatile HttpURLConnection conn; // connexion en cours, coupée net par une pause
        Job(String key, String url, String ua, String ext, String title, String poster) { this.poster = poster; this.key = key; this.url = url; this.ua = ua; this.ext = ext; this.title = title; }
    }
    interface Listener { void on(String key, String state, long done, long total, String path, String err); }

    static final ConcurrentHashMap<String, Job> JOBS = new ConcurrentHashMap<>();
    static volatile Listener listener;
    /** Un seul téléchargement à la fois : chacun occupe une connexion de l'abonnement. Les autres attendent leur tour. */
    private static final ExecutorService QUEUE = Executors.newSingleThreadExecutor();
    /**
     * Ne jamais harceler le serveur du fournisseur (mêmes règles dans desktop/downloads.js) : trois essais de plus en plus espacés, puis toute la file s'arrête.
     * Secondes d'attente après un réseau perdu, après le 1er échec, après le 2e. Le compteur ne repart que si l'essai a vraiment avancé (STEP).
     */
    private static final int[] WAITS = { 5, 15, 60 };
    private static final long STEP = 20_000_000L;
    private int absent; // fichiers absents de suite
    private static final String CHANNEL = "telechargements", CHANNEL_DONE = "telechargements_finis", PAUSE = "pause";
    private static final int ID = 7301;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private PowerManager.WakeLock wake;
    private long lastNote;
    private int lastStart;
    /** Réglage « Wi-Fi seulement » : sur une connexion mesurée (4G, partage), on attend le Wi-Fi. */
    static volatile boolean wifiOnly = true;
    private volatile String waitingFor; // « wifi », « reseau » ou null

    static File dir(Context c) {
        File d = new File(c.getFilesDir(), "dl");
        if (!d.exists()) d.mkdirs();
        return d;
    }
    static String safe(String k) { return k.replaceAll("[^A-Za-z0-9_-]", "_"); }

    static void start(Context c, String key, String url, String ua, String ext, String title, String poster) {
        Job j = new Job(key, url, ua, ext.replaceAll("[^A-Za-z0-9]", ""), title, poster);
        synchronized (JOBS) {
            Job old = JOBS.putIfAbsent(key, j);
            if (old != null) { if (old.stop) old.again = true; return; }
        }
        long have = new File(dir(c), safe(key) + ".part").length();
        j.done = have;
        try {
            Intent i = new Intent(c, DownloadService.class).putExtra("key", key);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (RuntimeException e) { // démarrage refusé (application en arrière-plan) : à reprendre d'un toucher
            JOBS.remove(key, j);
            emit(key, "pause", have, 0, null, null);
            return;
        }
        if (JOBS.size() > 1) emit(key, "wait", have, 0, null, null);
    }
    static void pause(String key) {
        Job j = JOBS.get(key);
        if (j == null) return;
        j.again = false;
        j.stop = true;
        if (!j.active) JOBS.remove(key, j); // encore en file d'attente
        // La pause se voit tout de suite, même si le réseau ne répond plus ; la connexion est coupée à part (interdit sur le fil principal).
        emit(key, "pause", j.done, j.total, null, null);
        HttpURLConnection c = j.conn;
        if (c != null) new Thread(c::disconnect).start();
    }
    static void pauseAll() { for (String k : JOBS.keySet()) pause(k); }
    static File posters(Context c) { File d = new File(dir(c), "p"); if (!d.exists()) d.mkdirs(); return d; }

    private static void emit(String key, String state, long done, long total, String path, String err) {
        Listener l = listener;
        if (l != null) l.on(key, state, done, total, path, err);
    }

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public void onCreate() {
        super.onCreate();
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Téléchargements en cours", NotificationManager.IMPORTANCE_LOW));
            nm.createNotificationChannel(new NotificationChannel(CHANNEL_DONE, "Téléchargements terminés", NotificationManager.IMPORTANCE_DEFAULT));
        }
        wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "flux:dl");
        wake.setReferenceCounted(false);
    }

    @Override
    public int onStartCommand(Intent i, int flags, int id) {
        lastStart = id;
        // À appeler à chaque démarrage, sinon Android arrête l'application.
        int type = Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC : 0;
        try { ServiceCompat.startForeground(this, ID, note(), type); } catch (RuntimeException e) { pauseAll(); }
        if (i != null && PAUSE.equals(i.getAction())) pauseAll();
        String key = i == null ? null : i.getStringExtra("key");
        Job j = key == null ? null : JOBS.get(key);
        if (j != null) { wake.acquire(6 * 3600 * 1000L); QUEUE.execute(() -> run(j)); }
        else ui.post(this::finishIfIdle);
        return START_NOT_STICKY;
    }

    /** Android 15 : ce type de service est limité à 6 h par jour ; on met en pause au lieu d'être arrêté de force. */
    @Override
    public void onTimeout(int startId, int fgsType) { pauseAll(); stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }

    @Override
    public void onDestroy() { pauseAll(); if (wake.isHeld()) wake.release(); super.onDestroy(); }

    private void run(Job j) {
        j.active = true;
        if (JOBS.get(j.key) != j) { ui.post(this::finishIfIdle); return; } // mis en pause ou retiré pendant l'attente
        File part = new File(dir(this), safe(j.key) + ".part"), fin = new File(dir(this), safe(j.key) + "." + j.ext);
        String state = "error", err = null, path = null;
        j.done = part.length();
        emit(j.key, "run", j.done, j.total, null, null);
        new Thread(() -> savePoster(j)).start(); // l'affiche ne retarde pas le film
        // Coupure : nouvel essai depuis l'endroit atteint. Fichier absent ou compte refusé : pas d'insistance.
        for (int t = 0; t < WAITS.length && !j.stop;) {
            awaitNetwork(j);
            if (j.stop) break;
            long before = j.done;
            try {
                err = fetch(j, part, j.url, 0);
                if (err != null || j.stop) break;
                if (fin.exists()) fin.delete();
                if (!part.renameTo(fin)) { err = "Écriture impossible"; break; }
                state = "done"; path = fin.getAbsolutePath(); j.done = j.total = fin.length();
                break;
            } catch (Exception e) {
                String m = e.getMessage();
                err = m != null && m.startsWith("HTTP ") ? m : e.getClass().getSimpleName();
                if (j.done - before >= STEP) t = 0;
                if (!offline() && !"wifi".equals(m)) t++;
                for (int w = 0; t < WAITS.length && w < WAITS[t] && !j.stop; w++) { try { Thread.sleep(1000); } catch (InterruptedException x) { j.stop = true; } }
            }
        }
        if (j.stop && !"done".equals(state)) { state = "pause"; err = null; }
        boolean again;
        synchronized (JOBS) { JOBS.remove(j.key, j); again = j.again && "pause".equals(state); }
        if (again) start(getApplicationContext(), j.key, j.url, j.ua, j.ext, j.title, j.poster);
        else emit(j.key, state, j.done, j.total, path, err);
        if (!"pause".equals(state)) finished(j, "done".equals(state));
        // Fichier absent (404) : ne concerne que lui, sauf deux de suite. Tout autre échec : le serveur refuse ou ne répond plus, on n'essaie pas les suivants.
        boolean failed = "error".equals(state);
        absent = failed && err != null && err.matches("HTTP 4(04|10|16)") ? absent + 1 : 0;
        if (failed && absent != 1) { absent = 0; pauseAll(); }
        ui.post(this::finishIfIdle);
    }

    private boolean metered() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        return cm != null && cm.getActiveNetworkInfo() != null && cm.isActiveNetworkMetered();
    }
    private boolean offline() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
        return cm != null && (cm.getActiveNetworkInfo() == null || !cm.getActiveNetworkInfo().isConnected());
    }
    /** Ce qui manque pour télécharger : « reseau », « wifi » ou null. */
    private String missing() { return offline() ? "reseau" : wifiOnly && metered() ? "wifi" : null; }
    private void awaitNetwork(Job j) {
        for (String w; !j.stop && (w = missing()) != null;) {
            if (!w.equals(waitingFor)) { waitingFor = w; emit(j.key, "wait", j.done, j.total, null, w); lastNote = 0; notifyProgress(); }
            try { Thread.sleep(2000); } catch (InterruptedException e) { j.stop = true; }
        }
        waitingFor = null;
    }

    /** Une connexion, depuis l'endroit atteint. Renvoie null (fini ou mis en pause) ou un refus définitif ; une coupure lève une exception. */
    private String fetch(Job j, File part, String url, int hops) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        j.conn = c;
        try {
            if (j.stop) return null;
            long have = part.length();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", j.ua);
            c.setRequestProperty("Connection", "close"); // fermée dès la fin : une seule connexion par abonnement
            if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
            int code = c.getResponseCode();
            // Java ne suit pas de lui-même une redirection de http vers https (ou l'inverse).
            if (code >= 300 && code < 400 && hops < 6 && c.getHeaderField("Location") != null) {
                String next = new URL(new URL(url), c.getHeaderField("Location")).toString();
                c.disconnect(); // avant d'ouvrir la suivante
                return fetch(j, part, next, hops + 1);
            }
            if (code == 416 && have > 0) { // fichier déjà complet, ou morceau inutilisable
                String r = c.getHeaderField("Content-Range");
                if (r != null && r.endsWith("/" + have)) { j.done = j.total = have; return null; }
                part.delete();
                return "HTTP 416";
            }
            if (code == 401 || code == 404 || code == 410) return "HTTP " + code;
            if (code != 200 && code != 206) throw new IOException("HTTP " + code); // serveur occupé, connexion pas encore libérée : nouvel essai espacé
            if (code == 200) have = 0; // pas de reprise possible : on repart de zéro
            long len = c.getContentLengthLong();
            j.done = have; j.total = len > 0 ? len + have : 0;
            if (len > 0 && len > getFilesDir().getUsableSpace() - 200_000_000L) return "Place insuffisante";
            if (j.stop) return null;
            emit(j.key, "run", have, j.total, null, null);
            long last = 0;
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part, have > 0)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while (!j.stop && (n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    have += n; j.done = have;
                    long now = System.currentTimeMillis();
                    if (now - last > 700 && !j.stop) { last = now; emit(j.key, "run", have, j.total, null, null); notifyProgress(); if (wifiOnly && metered()) throw new IOException("wifi"); }
                }
            }
            if (!j.stop && j.total > 0 && have < j.total) throw new IOException("coupé");
            return null;
        } finally { j.conn = null; c.disconnect(); }
    }

    /** Affiche gardée avec le film : la page reste belle sans réseau. Un échec est sans conséquence. */
    private void savePoster(Job j) {
        File f = new File(posters(this), safe(j.key) + ".img");
        if (f.exists() || j.poster == null || !j.poster.startsWith("http")) return;
        File tmp = new File(posters(this), safe(j.key) + ".tmp");
        try {
            HttpURLConnection c = (HttpURLConnection) new URL(j.poster).openConnection();
            c.setConnectTimeout(5000);
            c.setReadTimeout(5000);
            c.setRequestProperty("User-Agent", j.ua);
            c.setRequestProperty("Connection", "close");
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(tmp)) {
                byte[] b = new byte[16 * 1024];
                int n;
                while ((n = in.read(b)) > 0) out.write(b, 0, n);
            } finally { c.disconnect(); }
            tmp.renameTo(f);
        } catch (Exception e) { tmp.delete(); }
    }

    private void finishIfIdle() {
        if (!JOBS.isEmpty()) { notifyProgress(); return; }
        if (wake.isHeld()) wake.release();
        // Un nouveau téléchargement vient d'être demandé : son démarrage arrive, le service reste.
        if (stopSelfResult(lastStart)) stopForeground(STOP_FOREGROUND_REMOVE);
    }

    private PendingIntent openApp() {
        Intent i = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** « 540 Mo », « 1,24 Go » ; total : « 1,2 Go », comme dans l'app (src/downloads.js). */
    private static String amount(long b, boolean total) {
        return b >= 1_000_000_000L ? String.format(java.util.Locale.FRANCE, total ? "%.1f Go" : "%.2f Go", b / 1e9) : Math.round(b / 1e6) + " Mo";
    }

    private Notification note() {
        long done = 0, total = 0;
        int waiting = 0;
        String name = "Téléchargement";
        for (Job j : JOBS.values()) if (j.active) { name = j.title; done = j.done; total = j.total; } else waiting++;
        int pct = total > 0 ? (int) (done * 100 / total) : 0;
        String text = "wifi".equals(waitingFor) ? "En attente du Wi-Fi" : waitingFor != null ? "En attente du réseau" : (total > 0 ? amount(done, false) + " sur " + amount(total, true) + " · " + pct + " %" : "En cours") + (waiting > 0 ? " · " + waiting + " en attente" : "");
        PendingIntent pause = PendingIntent.getService(this, 1, new Intent(this, DownloadService.class).setAction(PAUSE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle(name)
            .setContentText(text)
            .setProgress(100, pct, total <= 0)
            .setOnlyAlertOnce(true).setOngoing(true).setSilent(true)
            .setContentIntent(openApp())
            .addAction(0, "Pause", pause)
            .build();
    }

    private void notifyProgress() {
        long now = System.currentTimeMillis();
        if (now - lastNote < 900 || JOBS.isEmpty()) return;
        lastNote = now;
        try { getSystemService(NotificationManager.class).notify(ID, note()); } catch (RuntimeException ignored) { }
    }

    private void finished(Job j, boolean ok) {
        Notification n = new NotificationCompat.Builder(this, Build.VERSION.SDK_INT >= 26 ? CHANNEL_DONE : CHANNEL)
            .setSmallIcon(ok ? android.R.drawable.stat_sys_download_done : android.R.drawable.stat_notify_error)
            .setContentTitle(j.title)
            .setContentText(ok ? "Prêt à regarder sans connexion" : "Téléchargement interrompu, à reprendre dans l’app")
            .setAutoCancel(true).setContentIntent(openApp()).build();
        try { getSystemService(NotificationManager.class).notify(j.key.hashCode(), n); } catch (RuntimeException ignored) { }
    }
}
