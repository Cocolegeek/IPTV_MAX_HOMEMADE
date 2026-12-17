package com.cocolegeek.flux;

import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import androidx.tvprovider.media.tv.TvContractCompat;
import androidx.tvprovider.media.tv.WatchNextProgram;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Rangée « Continuer à regarder » de l'accueil Google TV / Android TV : les dernières chaînes regardées (API Watch Next). */
@CapacitorPlugin(name = "HomeRow")
public class HomeRowPlugin extends Plugin {
    @PluginMethod
    public void publish(PluginCall call) {
        final JSArray items = call.getArray("items");
        if (items == null) { call.resolve(); return; }
        // Hors du fil principal : le fournisseur de contenu de la télé peut répondre lentement.
        new Thread(() -> {
            try {
                ContentResolver cr = getContext().getContentResolver();
                // Un nouvel état remplace l'ancien : on retire d'abord nos propres entrées.
                try (Cursor c = cr.query(TvContractCompat.WatchNextPrograms.CONTENT_URI, WatchNextProgram.PROJECTION, null, null, null)) {
                    if (c != null) {
                        while (c.moveToNext()) {
                            WatchNextProgram old = WatchNextProgram.fromCursor(c);
                            cr.delete(TvContractCompat.buildWatchNextProgramUri(old.getId()), null, null);
                        }
                    }
                }
                long now = System.currentTimeMillis();
                for (int i = 0; i < items.length(); i++) {
                    JSObject it = JSObject.fromJSONObject(items.getJSONObject(i));
                    String id = it.getString("id");
                    String title = it.getString("title");
                    if (id == null || title == null) continue;
                    Intent open = new Intent(getContext(), MainActivity.class);
                    open.setAction(Intent.ACTION_VIEW);
                    open.setData(Uri.parse("potimarron://live/" + Uri.encode(id)));
                    open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    WatchNextProgram.Builder b = new WatchNextProgram.Builder();
                    b.setType(TvContractCompat.WatchNextPrograms.TYPE_CLIP)
                        .setWatchNextType(TvContractCompat.WatchNextPrograms.WATCH_NEXT_TYPE_CONTINUE)
                        .setLastEngagementTimeUtcMillis(now - i * 1000L) // la plus récente en premier
                        .setTitle(title)
                        .setInternalProviderId(id)
                        .setPosterArtAspectRatio(TvContractCompat.WatchNextPrograms.ASPECT_RATIO_1_1)
                        .setIntent(open);
                    String desc = it.getString("desc");
                    if (desc != null && !desc.isEmpty()) b.setDescription(desc);
                    String image = it.getString("image");
                    if (image != null && image.startsWith("http")) b.setPosterArtUri(Uri.parse(image));
                    cr.insert(TvContractCompat.WatchNextPrograms.CONTENT_URI, b.build().toContentValues());
                }
            } catch (Exception e) {
                // La rangée est un plus : jamais d'erreur visible si la télé ne l'accepte pas.
            }
        }).start();
        call.resolve();
    }
}
