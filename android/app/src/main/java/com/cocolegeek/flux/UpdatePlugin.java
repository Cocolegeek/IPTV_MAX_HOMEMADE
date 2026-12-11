package com.cocolegeek.flux;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Télécharge la nouvelle version puis ouvre l'installateur d'Android, qui vérifie la signature. */
@CapacitorPlugin(name = "Updater")
public class UpdatePlugin extends Plugin {
    private static final String SOURCE = "https://github.com/Cocolegeek/IPTV_MAX_HOMEMADE/releases/download/";
    private volatile boolean busy;

    @PluginMethod
    public void install(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith(SOURCE)) {
            call.reject("Adresse de mise à jour refusée");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getContext().getPackageManager().canRequestPackageInstalls()) {
            try {
                getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getContext().getPackageName())));
                call.resolve(new JSObject().put("needPermission", true));
            } catch (ActivityNotFoundException e) {
                call.reject("Autorise Potimarron TV à installer des applications dans les réglages de l'appareil");
            }
            return;
        }
        if (busy) {
            call.reject("Téléchargement déjà en cours");
            return;
        }
        busy = true;
        new Thread(() -> {
            try {
                File apk = download(url);
                // Terminé : plus de téléchargement en cours, l'écran peut relancer sans attendre l'installateur.
                // Android 6 n'accepte qu'une adresse de fichier ; les versions suivantes exigent le FileProvider.
                Uri uri = Build.VERSION.SDK_INT < Build.VERSION_CODES.N ? Uri.fromFile(apk)
                        : FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent intent = new Intent(Intent.ACTION_VIEW)
                        .setDataAndType(uri, "application/vnd.android.package-archive")
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                // L'installateur doit être lancé depuis l'activité, sur le fil principal (sur Android TV, le lancement depuis un fil de téléchargement était ignoré).
                getActivity().runOnUiThread(() -> {
                    try {
                        getActivity().startActivity(intent);
                        call.resolve(new JSObject());
                    } catch (Exception e) {
                        call.reject("Installation impossible : " + e.getMessage());
                    }
                });
            } catch (Exception e) {
                call.reject("Mise à jour impossible : " + e.getMessage());
            } finally {
                busy = false;
            }
        }).start();
    }

    private File download(String url) throws IOException {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setConnectTimeout(20000);
        connection.setReadTimeout(30000);
        try {
            if (connection.getResponseCode() != 200) throw new IOException("HTTP " + connection.getResponseCode());
            File folder = Build.VERSION.SDK_INT < Build.VERSION_CODES.N ? getContext().getExternalCacheDir() : getContext().getCacheDir();
            // Un nom par version : un fichier déjà complet est réutilisé sans retélécharger.
            File apk = new File(folder, "flux-update-" + Integer.toHexString(url.hashCode()) + ".apk");
            long total = connection.getContentLength();
            if (apk.exists() && total > 0 && apk.length() == total) {
                notifyListeners("progress", new JSObject().put("loaded", total).put("total", total));
                return apk;
            }
            File part = new File(folder, apk.getName() + ".part");
            File[] old = folder.listFiles((d, n) -> n.startsWith("flux-update"));
            if (old != null) for (File f : old) if (!f.equals(apk)) f.delete();
            long loaded = 0, last = 0;
            try (InputStream in = connection.getInputStream(); OutputStream out = new FileOutputStream(part)) {
                byte[] buffer = new byte[65536];
                int read;
                while ((read = in.read(buffer)) != -1) {
                    out.write(buffer, 0, read);
                    loaded += read;
                    // Progression envoyée à l'écran de mise à jour (au plus ~6 fois par seconde).
                    long now = System.currentTimeMillis();
                    if (now - last > 160) {
                        last = now;
                        notifyListeners("progress", new JSObject().put("loaded", loaded).put("total", total));
                    }
                }
            }
            notifyListeners("progress", new JSObject().put("loaded", loaded).put("total", total));
            if (!part.renameTo(apk)) throw new IOException("Fichier téléchargé inutilisable");
            return apk;
        } finally {
            connection.disconnect();
        }
    }
}
