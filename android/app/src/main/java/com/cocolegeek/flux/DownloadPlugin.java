package com.cocolegeek.flux;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Téléchargement de films et d'épisodes dans l'espace privé de l'application (aucune permission, effacés avec elle).
 * Reprise possible (en-tête Range) : un fichier « .part » grandit jusqu'à la fin, puis prend son nom définitif.
 */
@CapacitorPlugin(name = "Downloader")
public class DownloadPlugin extends Plugin {
    private final ConcurrentHashMap<String, Boolean> running = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Boolean> stop = new ConcurrentHashMap<>();

    private File dir() {
        File d = new File(getContext().getFilesDir(), "dl");
        if (!d.exists()) d.mkdirs();
        return d;
    }

    private static String safe(String k) { return k.replaceAll("[^A-Za-z0-9_-]", "_"); }

    private void emit(String key, String state, long done, long total, String path, String err) {
        JSObject o = new JSObject();
        o.put("key", key);
        o.put("state", state);
        o.put("done", done);
        o.put("total", total);
        if (path != null) o.put("path", path);
        if (err != null) o.put("error", err);
        notifyListeners("dl", o);
    }

    @PluginMethod
    public void start(PluginCall call) {
        final String key = call.getString("key"), url = call.getString("url"), ua = call.getString("userAgent", "VLC/3.0.20 LibVLC/3.0.20");
        String ext = call.getString("ext", "mp4");
        if (key == null || url == null) { call.reject("Téléchargement invalide"); return; }
        if (running.putIfAbsent(key, true) != null) { call.resolve(); return; }
        stop.remove(key);
        final File part = new File(dir(), safe(key) + ".part"), fin = new File(dir(), safe(key) + "." + ext.replaceAll("[^A-Za-z0-9]", ""));
        call.resolve();
        new Thread(() -> {
            HttpURLConnection c = null;
            long have = part.exists() ? part.length() : 0, total = 0;
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(20000);
                c.setReadTimeout(30000);
                c.setRequestProperty("User-Agent", ua);
                if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
                int code = c.getResponseCode();
                if (code != 200 && code != 206) {
                    emit(key, "error", have, 0, null, "HTTP " + code);
                    return;
                }
                if (code == 200 && have > 0) have = 0; // le serveur ignore Range : on repart de zéro
                long len = c.getContentLengthLong();
                total = len > 0 ? len + have : 0;
                emit(key, "run", have, total, null, null);
                long last = 0;
                try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part, have > 0)) {
                    byte[] buf = new byte[64 * 1024];
                    int n;
                    while ((n = in.read(buf)) > 0) {
                        if (stop.containsKey(key)) { out.flush(); emit(key, "pause", have, total, null, null); return; }
                        out.write(buf, 0, n);
                        have += n;
                        long now = System.currentTimeMillis();
                        if (now - last > 700) { last = now; emit(key, "run", have, total, null, null); }
                    }
                }
                if (total > 0 && have < total) { emit(key, "error", have, total, null, "Coupé"); return; }
                if (fin.exists()) fin.delete();
                if (!part.renameTo(fin)) { emit(key, "error", have, total, null, "Écriture impossible"); return; }
                emit(key, "done", fin.length(), fin.length(), fin.getAbsolutePath(), null);
            } catch (Exception e) {
                emit(key, "error", have, total, null, e.getClass().getSimpleName());
            } finally {
                if (c != null) c.disconnect();
                running.remove(key);
            }
        }, "dl-" + key).start();
    }

    @PluginMethod
    public void pause(PluginCall call) {
        String key = call.getString("key");
        if (key != null) stop.put(key, true);
        call.resolve();
    }

    @PluginMethod
    public void pauseAll(PluginCall call) {
        for (String k : running.keySet()) stop.put(k, true);
        call.resolve();
    }

    @PluginMethod
    public void remove(PluginCall call) {
        String key = call.getString("key");
        if (key != null) {
            stop.put(key, true);
            new Thread(() -> {
                for (int i = 0; i < 50 && running.containsKey(key); i++) { try { Thread.sleep(100); } catch (InterruptedException e) { break; } }
                File[] fs = dir().listFiles();
                if (fs != null) for (File f : fs) if (f.getName().startsWith(safe(key) + ".")) f.delete();
                stop.remove(key);
            }).start();
        }
        call.resolve();
    }

    /** Fichiers présents (terminés ou en cours) et place libre. */
    @PluginMethod
    public void list(PluginCall call) {
        JSArray arr = new JSArray();
        File[] fs = dir().listFiles();
        if (fs != null) for (File f : fs) {
            JSObject o = new JSObject();
            String n = f.getName();
            o.put("name", n);
            o.put("size", f.length());
            o.put("part", n.endsWith(".part"));
            o.put("path", f.getAbsolutePath());
            arr.put(o);
        }
        JSObject out = new JSObject();
        out.put("files", arr);
        out.put("free", getContext().getFilesDir().getUsableSpace());
        call.resolve(out);
    }
}
