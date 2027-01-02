package com.cocolegeek.flux;

import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/** Ouvre le lecteur vidéo natif et renvoie la position à sa fermeture. */
@CapacitorPlugin(name = "NativePlayer")
public class NativePlayerPlugin extends Plugin {
    private static java.lang.ref.WeakReference<NativePlayerPlugin> current = new java.lang.ref.WeakReference<>(null);

    @Override
    public void load() {
        current = new java.lang.ref.WeakReference<>(this);
    }

    /** Position envoyée à la page pendant la lecture : le film reste dans « Poursuivre la lecture » même si l'application est arrêtée avant la sortie du lecteur. */
    static void progress(int index, long positionMs, long durationMs) {
        NativePlayerPlugin p = current.get();
        if (p == null) return;
        JSObject out = new JSObject();
        out.put("index", index);
        out.put("position", positionMs / 1000.0);
        out.put("duration", durationMs / 1000.0);
        p.notifyListeners("progress", out);
    }

    /** Direct : la chaîne n° index est regardée et son programme en cours n'est pas connu ; la page répond par `programme`. */
    static void wantProgramme(int index) {
        NativePlayerPlugin p = current.get();
        if (p == null) return;
        JSObject out = new JSObject();
        out.put("index", index);
        p.notifyListeners("wantProgramme", out);
    }

    /** Découpes de l'écran (caméra, encoche), en pixels de la page : les boutons du haut passent à côté ou s'arrêtent dessous (src/cutout.js). */
    @PluginMethod
    public void cutouts(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            JSArray list = new JSArray();
            if (android.os.Build.VERSION.SDK_INT >= 28) {
                android.view.WindowInsets in = getActivity().getWindow().getDecorView().getRootWindowInsets();
                android.view.DisplayCutout cut = in == null ? null : in.getDisplayCutout();
                float d = getContext().getResources().getDisplayMetrics().density;
                if (cut != null) for (android.graphics.Rect r : cut.getBoundingRects()) {
                    JSObject o = new JSObject();
                    o.put("left", (double) (r.left / d));
                    o.put("right", (double) (r.right / d));
                    o.put("top", (double) (r.top / d));
                    o.put("bottom", (double) (r.bottom / d));
                    list.put(o);
                }
            }
            JSObject out = new JSObject();
            out.put("list", list);
            call.resolve(out);
        });
    }

    @PluginMethod
    public void programme(PluginCall call) {
        PlayerActivity.setProgramme(call.getInt("index", -1), call.getString("value", ""));
        call.resolve();
    }

    /** Retour depuis l'accueil : l'application passe en arrière-plan sans être détruite (reprise instantanée, comme les autres applications). */
    /** Bande-annonce ouverte ou fermée. TV : la télécommande pilote les commandes de YouTube (MainActivity.dispatchKeyEvent). Téléphone, tablette : paysage, comme le lecteur. */
    @PluginMethod
    public void trailer(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false)), tv = Boolean.TRUE.equals(call.getBoolean("tv", false)) || getContext().getPackageManager().hasSystemFeature("android.software.leanback");
        MainActivity.trailerKeys = on; // sans condition de support : certaines TV se déclarent tactiles, et un téléphone n'envoie pas ces touches
        if (!tv) getActivity().runOnUiThread(() -> getActivity().setRequestedOrientation(on ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        call.resolve();
    }

    /** Page Chaînes sur télévision : la chaîne choisie joue dans la vignette, posée sur la page (coordonnées de la page, large de `vw`). */
    @PluginMethod
    public void mini(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            MiniPlayer.start(getActivity(), getBridge().getWebView(), call);
            call.resolve();
        });
    }

    @PluginMethod
    public void miniStop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            MiniPlayer.stop();
            call.resolve();
        });
    }

    /** La vignette joue (« on ») ou la chaîne ne répond pas (« off »). */
    static void miniState(String state) {
        NativePlayerPlugin p = current.get();
        if (p == null) return;
        JSObject out = new JSObject();
        out.put("state", state);
        p.notifyListeners("mini", out);
    }

    /** Fiche affichée : début de la vidéo chargé d'avance (Ahead). Répond quand plus rien ne se charge. */
    @PluginMethod
    public void ahead(PluginCall call) {
        String url = call.getString("url", "");
        long position = (long) (call.getDouble("position", 0.0) * 1000);
        getActivity().runOnUiThread(() -> Ahead.start(getContext().getApplicationContext(), url, position, call.getString("userAgent"), call::resolve));
    }

    @PluginMethod
    public void aheadStop(PluginCall call) {
        getActivity().runOnUiThread(() -> { Ahead.stop(); call.resolve(); });
    }

    /** « Mode TV » du téléphone : retenu sur l'appareil, puis l'application redémarre dans l'autre interface. */
    @PluginMethod
    public void tvMode(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        call.resolve();
        getActivity().runOnUiThread(() -> {
            MiniPlayer.stop();
            TvMode.set(getContext(), on);
            Intent i = getContext().getPackageManager().getLaunchIntentForPackage(getContext().getPackageName());
            if (i != null) getContext().startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK));
        });
    }

    @PluginMethod
    public void minimize(PluginCall call) {
        getActivity().moveTaskToBack(true);
        call.resolve();
    }

    @PluginMethod
    public void play(PluginCall call) {
        JSArray urls = call.getArray("urls");
        JSArray titles = call.getArray("titles");
        if (urls == null || urls.length() == 0 || titles == null) {
            call.reject("Rien à lire");
            return;
        }
        try {
            Intent intent = new Intent(getContext(), "vlc".equals(call.getString("engine", "exo")) ? VlcPlayerActivity.class : PlayerActivity.class);
            intent.putExtra("urls", urls.<String>toList().toArray(new String[0]));
            JSArray alts = call.getArray("alts");
            if (alts != null) intent.putExtra("alts", alts.<String>toList().toArray(new String[0]));
            JSArray variants = call.getArray("variants");
            if (variants != null) intent.putExtra("variants", variants.<String>toList().toArray(new String[0]));
            intent.putExtra("titles", titles.<String>toList().toArray(new String[0]));
            JSArray heads = call.getArray("heads");
            if (heads != null) intent.putExtra("heads", heads.<String>toList().toArray(new String[0]));
            JSArray epis = call.getArray("epis");
            if (epis != null) intent.putExtra("epis", epis.<String>toList().toArray(new String[0]));
            JSArray progs = call.getArray("progs");
            if (progs != null) intent.putExtra("progs", progs.<String>toList().toArray(new String[0]));
            JSArray stills = call.getArray("stills");
            if (stills != null) intent.putExtra("stills", stills.<String>toList().toArray(new String[0]));
            intent.putExtra("pcts", call.getString("pcts", ""));
            intent.putExtra("resumes", call.getString("resumes", ""));
            JSArray plots = call.getArray("plots");
            if (plots != null) intent.putExtra("plots", plots.<String>toList().toArray(new String[0]));
            intent.putExtra("fallback", Boolean.TRUE.equals(call.getBoolean("fallback", false)));
            intent.putExtra("index", call.getInt("index", 0));
            intent.putExtra("position", call.getDouble("position", 0.0));
            intent.putExtra("live", Boolean.TRUE.equals(call.getBoolean("live", false)));
            intent.putExtra("mini", Boolean.TRUE.equals(call.getBoolean("mini", false)));
            intent.putExtra("thumbs", Boolean.TRUE.equals(call.getBoolean("thumbs", false)));
            intent.putExtra("conns", call.getInt("conns", 0));
            intent.putExtra("autoNext", Boolean.TRUE.equals(call.getBoolean("autoNext", true)));
            intent.putExtra("skipIl", call.getInt("skipIl", 0));
            intent.putExtra("skipIs", call.getInt("skipIs", -1));
            intent.putExtra("skipCr", call.getInt("skipCr", 0));
            intent.putExtra("marks", call.getString("marks", ""));
            intent.putExtra("base", call.getInt("base", 0));
            intent.putExtra("total", call.getInt("total", 0));
            intent.putExtra("last", call.getInt("last", -1));
            intent.putExtra("buffer", call.getInt("buffer", 30));
            intent.putExtra("maxQuality", call.getInt("maxQuality", 0));
            intent.putExtra("aspect", call.getString("aspect", "contain"));
            intent.putExtra("subSize", call.getString("subSize", "m"));
            intent.putExtra("subColor", call.getString("subColor", "white"));
            intent.putExtra("subBold", Boolean.TRUE.equals(call.getBoolean("subBold", false)));
            intent.putExtra("subPos", call.getString("subPos", "mid"));
            intent.putExtra("subFont", call.getString("subFont", "sans"));
            intent.putExtra("subBg", call.getString("subBg", "outline"));
            intent.putExtra("userAgent", call.getString("userAgent"));
            intent.putExtra("origLang", call.getString("origLang", ""));
            intent.putExtra("audioMode", call.getString("audioMode", "auto"));
            startActivityForResult(call, intent, "closed");
            getActivity().overridePendingTransition(0, 0);
        } catch (JSONException e) {
            call.reject("Liste de lecture invalide");
        }
    }

    @ActivityCallback
    private void closed(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        JSObject out = new JSObject();
        if (data != null) {
            out.put("index", data.getIntExtra("index", 0));
            out.put("ended", data.getBooleanExtra("ended", false));
            out.put("failed", data.getBooleanExtra("failed", false));
            out.put("position", data.getDoubleExtra("position", 0));
            out.put("duration", data.getDoubleExtra("duration", 0));
            out.put("skipIl", data.getIntExtra("skipIl", -1));
            out.put("skipIs", data.getIntExtra("skipIs", -1));
            out.put("skipCr", data.getIntExtra("skipCr", -1));
            out.put("jump", data.getIntExtra("jump", -1));
            String mode = data.getStringExtra("mode");
            if (mode != null && !mode.isEmpty()) out.put("mode", mode);
            String picks = data.getStringExtra("picks");
            if (picks != null && !picks.isEmpty()) out.put("picks", picks);
        }
        call.resolve(out);
    }
}
