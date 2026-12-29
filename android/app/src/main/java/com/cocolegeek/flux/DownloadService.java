package com.cocolegeek.flux;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Téléchargements de films et d'épisodes au premier plan : ils continuent application fermée, avec une notification de progression.
 * Fichiers dans l'espace privé de l'application ; « .part » grandit et se reprend (en-tête Range), puis prend son nom définitif.
 */
public class DownloadService extends Service {
    static final class Job {
        final String key, url, ua, ext, title;
        volatile long done, total;
        volatile boolean stop;
        Job(String key, String url, String ua, String ext, String title) { this.key = key; this.url = url; this.ua = ua; this.ext = ext; this.title = title; }
    }
    interface Listener { void on(String key, String state, long done, long total, String path, String err); }

    static final ConcurrentHashMap<String, Job> JOBS = new ConcurrentHashMap<>();
    static volatile Listener listener;
    private static final String CHANNEL = "telechargements", CHANNEL_DONE = "telechargements_finis", PAUSE = "pause";
    private static final int ID = 7301;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private PowerManager.WakeLock wake;
    private long lastNote;

    static File dir(Context c) {
        File d = new File(c.getFilesDir(), "dl");
        if (!d.exists()) d.mkdirs();
        return d;
    }
    static String safe(String k) { return k.replaceAll("[^A-Za-z0-9_-]", "_"); }

    static void start(Context c, String key, String url, String ua, String ext, String title) {
        Job j = new Job(key, url, ua, ext.replaceAll("[^A-Za-z0-9]", ""), title);
        if (JOBS.putIfAbsent(key, j) != null) return;
        try {
            Intent i = new Intent(c, DownloadService.class).putExtra("key", key);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
        } catch (RuntimeException e) { // démarrage refusé (application en arrière-plan) : à reprendre d'un toucher
            JOBS.remove(key, j);
            emit(key, "pause", new File(dir(c), safe(key) + ".part").length(), 0, null, null);
        }
    }
    static void pause(String key) { Job j = JOBS.get(key); if (j != null) j.stop = true; }
    static void pauseAll() { for (Job j : JOBS.values()) j.stop = true; }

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
        // À appeler à chaque démarrage, sinon Android arrête l'application.
        int type = Build.VERSION.SDK_INT >= 29 ? ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC : 0;
        try { ServiceCompat.startForeground(this, ID, note(), type); } catch (RuntimeException e) { pauseAll(); }
        if (i != null && PAUSE.equals(i.getAction())) pauseAll();
        String key = i == null ? null : i.getStringExtra("key");
        Job j = key == null ? null : JOBS.get(key);
        if (j != null) { wake.acquire(6 * 3600 * 1000L); new Thread(() -> run(j), "dl-" + key).start(); }
        else ui.post(this::finishIfIdle);
        return START_NOT_STICKY;
    }

    /** Android 15 : ce type de service est limité à 6 h par jour ; on met en pause au lieu d'être arrêté de force. */
    @Override
    public void onTimeout(int startId, int fgsType) { pauseAll(); stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }

    @Override
    public void onDestroy() { pauseAll(); if (wake.isHeld()) wake.release(); super.onDestroy(); }

    private void run(Job j) {
        File part = new File(dir(this), safe(j.key) + ".part"), fin = new File(dir(this), safe(j.key) + "." + j.ext);
        HttpURLConnection c = null;
        long have = part.exists() ? part.length() : 0;
        String state = "error", err = null, path = null;
        try {
            c = (HttpURLConnection) new URL(j.url).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", j.ua);
            if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
            int code = c.getResponseCode();
            if (code != 200 && code != 206) { err = "HTTP " + code; return; }
            if (code == 200) have = 0; // pas de reprise possible : on repart de zéro
            long len = c.getContentLengthLong();
            j.done = have; j.total = len > 0 ? len + have : 0;
            emit(j.key, "run", have, j.total, null, null);
            long last = System.currentTimeMillis();
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part, have > 0)) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while (!j.stop && (n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    have += n; j.done = have;
                    long now = System.currentTimeMillis();
                    if (now - last > 700) { last = now; emit(j.key, "run", have, j.total, null, null); notifyProgress(); }
                }
            }
            if (j.stop) { state = "pause"; return; }
            if (j.total > 0 && have < j.total) { err = "Coupé"; return; }
            if (fin.exists()) fin.delete();
            if (!part.renameTo(fin)) { err = "Écriture impossible"; return; }
            state = "done"; path = fin.getAbsolutePath(); have = fin.length(); j.total = have;
        } catch (Exception e) {
            if (j.stop) state = "pause"; else err = e.getClass().getSimpleName();
        } finally {
            if (c != null) c.disconnect();
            JOBS.remove(j.key, j);
            emit(j.key, state, have, j.total, path, err);
            if (!j.stop && !"pause".equals(state)) finished(j, "done".equals(state));
            ui.post(this::finishIfIdle);
        }
    }

    private void finishIfIdle() {
        if (!JOBS.isEmpty()) { notifyProgress(); return; }
        if (wake.isHeld()) wake.release();
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    private PendingIntent openApp() {
        Intent i = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        return PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification note() {
        long done = 0, total = 0;
        boolean known = true;
        String name = "";
        int n = 0;
        for (Job j : JOBS.values()) { n++; name = j.title; done += j.done; total += j.total; if (j.total <= 0) known = false; }
        int pct = known && total > 0 ? (int) (done * 100 / total) : 0;
        PendingIntent pause = PendingIntent.getService(this, 1, new Intent(this, DownloadService.class).setAction(PAUSE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle(n > 1 ? n + " téléchargements" : n == 1 ? name : "Téléchargement")
            .setContentText(known && total > 0 ? pct + " %" : "En cours")
            .setProgress(100, pct, !known || total <= 0)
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
