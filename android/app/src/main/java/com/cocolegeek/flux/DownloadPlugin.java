package com.cocolegeek.flux;

import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

/** Pont entre la page et le service de téléchargement (voir DownloadService). */
@CapacitorPlugin(name = "Downloader")
public class DownloadPlugin extends Plugin {
    @Override
    public void load() {
        DownloadService.listener = (key, state, done, total, path, err) -> {
            JSObject o = new JSObject();
            o.put("key", key);
            o.put("state", state);
            o.put("done", done);
            o.put("total", total);
            if (path != null) o.put("path", path);
            if (err != null) o.put("error", err);
            notifyListeners("dl", o);
        };
    }

    @PluginMethod
    public void start(PluginCall call) {
        String key = call.getString("key"), url = call.getString("url");
        if (key == null || url == null) { call.reject("Téléchargement invalide"); return; }
        // Notification de progression (Android 13 et plus) : demandée une fois ; refusée, le téléchargement marche sans elle.
        if (Build.VERSION.SDK_INT >= 33 && getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            getActivity().requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 7302);
        DownloadService.start(getContext().getApplicationContext(), key, url, call.getString("userAgent", "VLC/3.0.20 LibVLC/3.0.20"), call.getString("ext", "mp4"), call.getString("title", "Téléchargement"), call.getString("poster", ""));
        call.resolve();
    }

    @PluginMethod
    public void pause(PluginCall call) {
        String key = call.getString("key");
        if (key != null) DownloadService.pause(key);
        call.resolve();
    }

    @PluginMethod
    public void wifiOnly(PluginCall call) { DownloadService.wifiOnly = !Boolean.FALSE.equals(call.getBoolean("on", true)); call.resolve(); }

    @PluginMethod
    public void pauseAll(PluginCall call) { DownloadService.pauseAll(); call.resolve(); }

    @PluginMethod
    public void remove(PluginCall call) {
        final String key = call.getString("key");
        if (key != null) {
            DownloadService.pause(key);
            new Thread(() -> {
                for (int i = 0; i < 400 && DownloadService.JOBS.containsKey(key); i++) { try { Thread.sleep(100); } catch (InterruptedException e) { break; } }
                File[] fs = DownloadService.dir(getContext()).listFiles();
                if (fs != null) for (File f : fs) if (f.getName().startsWith(DownloadService.safe(key) + ".")) f.delete();
                new File(DownloadService.posters(getContext()), DownloadService.safe(key) + ".img").delete();
            }).start();
        }
        call.resolve();
    }

    /** Fichiers présents, téléchargements en cours et place libre : sert aussi à rattraper ce qui s'est fini application fermée. */
    @PluginMethod
    public void list(PluginCall call) {
        JSArray arr = new JSArray(), run = new JSArray(), wait = new JSArray();
        File[] fs = DownloadService.dir(getContext()).listFiles();
        if (fs != null) for (File f : fs) {
            if (f.isDirectory()) continue;
            JSObject o = new JSObject();
            String n = f.getName();
            o.put("name", n);
            o.put("size", f.length());
            o.put("part", n.endsWith(".part"));
            o.put("path", f.getAbsolutePath());
            arr.put(o);
        }
        for (DownloadService.Job j : DownloadService.JOBS.values()) (j.active ? run : wait).put(j.key);
        JSObject out = new JSObject();
        out.put("files", arr);
        out.put("running", run);
        out.put("waiting", wait);
        out.put("posters", DownloadService.posters(getContext()).getAbsolutePath());
        out.put("free", getContext().getFilesDir().getUsableSpace());
        call.resolve(out);
    }
}
