package com.cocolegeek.flux;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** Client minimal de l'API OpenSubtitles v1 : un sous-titre, cherché puis téléchargé seulement à la demande (clé et compte de l'utilisateur). */
final class OpenSubtitles {
    static final class Failure extends Exception {
        Failure(String m) {
            super(m);
        }
    }

    private OpenSubtitles() {}

    private static JSONObject call(String key, String token, String host, String path, String body) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL("https://" + host + "/api/v1" + path).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(12000);
        c.setRequestProperty("Api-Key", key);
        c.setRequestProperty("Accept", "application/json");
        c.setRequestProperty("Content-Type", "application/json");
        c.setRequestProperty("User-Agent", "PotimarronTV v1");
        if (token != null) c.setRequestProperty("Authorization", "Bearer " + token);
        if (body != null) {
            c.setRequestMethod("POST");
            c.setDoOutput(true);
            try (OutputStream o = c.getOutputStream()) {
                o.write(body.getBytes(StandardCharsets.UTF_8));
            }
        }
        int code = c.getResponseCode();
        InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        if (in != null) {
            byte[] b = new byte[4096];
            int n;
            while ((n = in.read(b)) > 0) buf.write(b, 0, n);
        }
        if (code >= 400) {
            if (code == 401 || code == 403) throw new Failure("Identifiants OpenSubtitles refusés");
            if (code == 406 || code == 429) throw new Failure("Quota de téléchargements atteint pour aujourd'hui");
            throw new Failure("Sous-titres en ligne indisponibles");
        }
        return new JSONObject(buf.toString("UTF-8"));
    }

    /** Lien du meilleur sous-titre de la langue, ou null s'il n'y en a pas. season / episode : -1 pour un film. */
    static String link(String key, String user, String pass, int tmdbId, int season, int episode, String lang) throws Exception {
        if (tmdbId <= 0) throw new Failure("Titre non reconnu : pas de sous-titre en ligne");
        // Sans compte : la clé seule suffit (quota anonyme). Avec un compte : connexion, quota plus large.
        String token = null;
        String host = "api.opensubtitles.com";
        if (user != null && !user.isEmpty() && pass != null && !pass.isEmpty()) {
            JSONObject login = call(key, null, host, "/login", new JSONObject().put("username", user).put("password", pass).toString());
            token = login.getString("token");
            host = login.optString("base_url", host).replaceFirst("^https?://", "");
        }
        // Paramètres dans l'ordre alphabétique (sinon l'API répond par une redirection).
        String l = lang.toLowerCase(Locale.ROOT);
        String q = season >= 0 && episode >= 0
                ? "episode_number=" + episode + "&languages=" + l + "&order_by=download_count&order_direction=desc&parent_tmdb_id=" + tmdbId + "&season_number=" + season + "&type=episode"
                : "languages=" + l + "&order_by=download_count&order_direction=desc&tmdb_id=" + tmdbId + "&type=movie";
        JSONObject res = call(key, token, host, "/subtitles?" + q, null);
        JSONArray data = res.optJSONArray("data");
        int best = -1;
        int bestScore = Integer.MIN_VALUE;
        for (int i = 0; data != null && i < data.length(); i++) {
            JSONObject a = data.getJSONObject(i).optJSONObject("attributes");
            if (a == null || a.optJSONArray("files") == null || a.getJSONArray("files").length() == 0) continue;
            // Traductions automatiques et versions pour malentendants en dernier ; ensuite le plus téléchargé.
            int score = Math.min(a.optInt("download_count", 0), 1_000_000) - (a.optBoolean("ai_translated") ? 10_000_000 : 0) - (a.optBoolean("hearing_impaired") ? 5_000_000 : 0);
            if (score > bestScore) {
                bestScore = score;
                best = i;
            }
        }
        if (best < 0) return null;
        long fileId = data.getJSONObject(best).getJSONObject("attributes").getJSONArray("files").getJSONObject(0).getLong("file_id");
        JSONObject d = call(key, token, host, "/download", new JSONObject().put("file_id", fileId).put("sub_format", "srt").toString());
        String link = d.optString("link", "");
        return link.isEmpty() ? null : link;
    }
}
