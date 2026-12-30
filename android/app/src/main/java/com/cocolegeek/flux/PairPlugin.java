package com.cocolegeek.flux;

import android.app.UiModeManager;
import android.content.Context;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.os.Handler;
import android.os.Looper;
import android.webkit.JavascriptInterface;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Remplissage de l'écran de connexion depuis un téléphone : petit serveur HTTP sur le réseau local, ouvert seulement
 * tant que le QR code est affiché. Le QR code porte un jeton propre à cet affichage : il ne vaut plus rien dès que la
 * connexion réussit ou que l'écran est quitté. Rien ne passe par un service extérieur, rien n'est écrit dans les journaux.
 */
@CapacitorPlugin(name = "Pair")
public class PairPlugin extends Plugin {
    /** Dit à la page si l'appareil est une télévision d'après Android lui-même : certains boîtiers se déclarent tactiles et passaient pour des téléphones. */
    public static class Device {
        private final boolean tv;
        Device(boolean tv) { this.tv = tv; }
        @JavascriptInterface
        public boolean isTv() { return tv; }
    }

    /** Appelé avant le chargement de la page : `window.fluxDevice` existe dès son premier script. */
    @Override
    public void load() {
        UiModeManager ui = (UiModeManager) getContext().getSystemService(Context.UI_MODE_SERVICE);
        boolean tv = (ui != null && ui.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION)
            || getContext().getPackageManager().hasSystemFeature(PackageManager.FEATURE_LEANBACK);
        getBridge().getWebView().addJavascriptInterface(new Device(tv), "fluxDevice");
    }

    private String pageCache;

    private String page() throws Exception {
        if (pageCache == null) {
            InputStream is = getContext().getAssets().open("pair.html");
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[4096];
            int n;
            while ((n = is.read(buf)) > 0) bo.write(buf, 0, n);
            is.close();
            pageCache = new String(bo.toByteArray(), StandardCharsets.UTF_8);
        }
        return pageCache;
    }

    private volatile ServerSocket server;
    private volatile String token;
    private volatile String logo = "";
    /** État lu par la page du téléphone : "" (rien), "wait" (accès reçus), "err" (refusés, avec la cause), "ok" (connecté). */
    private volatile String state = "", cause = "";
    private final Handler main = new Handler(Looper.getMainLooper());

    @PluginMethod
    public synchronized void start(PluginCall call) {
        stopServer();
        try {
            byte[] raw = new byte[9];
            new SecureRandom().nextBytes(raw);
            StringBuilder sb = new StringBuilder();
            for (byte b : raw) sb.append(String.format("%02x", b));
            token = sb.toString();
            state = "";
            cause = "";
            String l = call.getString("logo");
            logo = l != null && l.startsWith("data:image/") && l.length() < 60000 ? l : "";
            String ip = localIp();
            if (ip == null) { call.reject("Pas de réseau local"); return; }
            final ServerSocket s = new ServerSocket(0);
            server = s;
            Thread t = new Thread(() -> serve(s));
            t.setDaemon(true);
            t.start();
            call.resolve(new JSObject().put("url", "http://" + ip + ":" + s.getLocalPort() + "/?t=" + token));
        } catch (Exception e) {
            stopServer();
            call.reject("Impossible d'ouvrir le remplissage depuis le téléphone");
        }
    }

    @PluginMethod
    public synchronized void stop(PluginCall call) {
        stopServer();
        call.resolve();
    }

    /** Résultat de la connexion, affiché sur le téléphone. Réussie : le serveur se ferme dès que le téléphone l'a lu, ou après 8 s. */
    @PluginMethod
    public void status(PluginCall call) {
        cause = call.getString("message", "");
        state = call.getString("state", "");
        if ("ok".equals(state)) {
            final ServerSocket s = server;
            main.postDelayed(() -> { if (server == s) stopServer(); }, 8000);
        }
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() { stopServer(); }

    private synchronized void stopServer() {
        ServerSocket s = server;
        server = null;
        token = null;
        if (s != null) { try { s.close(); } catch (Exception e) { /* déjà fermé */ } }
    }

    private static String localIp() throws Exception {
        for (NetworkInterface ni : Collections.list(NetworkInterface.getNetworkInterfaces())) {
            if (!ni.isUp() || ni.isLoopback() || ni.isVirtual()) continue;
            for (InetAddress a : Collections.list(ni.getInetAddresses())) {
                if (a instanceof Inet4Address && a.isSiteLocalAddress()) return a.getHostAddress();
            }
        }
        return null;
    }

    /** Un fil par connexion : les navigateurs en ouvrent d'avance sans rien envoyer, elles ne doivent pas bloquer les autres. */
    private void serve(ServerSocket s) {
        ExecutorService pool = Executors.newFixedThreadPool(8);
        while (server == s) {
            try {
                final Socket c = s.accept();
                pool.execute(() -> {
                    try (Socket k = c) {
                        k.setSoTimeout(4000);
                        if (handle(k) && server == s) stopServer();
                    } catch (Exception e) { /* connexion coupée */ }
                });
            } catch (Exception e) {
                break;
            }
        }
        pool.shutdown();
    }

    private static boolean sameToken(String a, String b) {
        return a != null && b != null && MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }

    private static Map<String, String> form(String q) throws Exception {
        Map<String, String> m = new HashMap<>();
        if (q == null) return m;
        for (String p : q.split("&")) {
            int i = p.indexOf('=');
            if (i > 0) m.put(URLDecoder.decode(p.substring(0, i), "UTF-8"), URLDecoder.decode(p.substring(i + 1), "UTF-8"));
        }
        return m;
    }

    /** Traite une requête ; vrai quand tout est fini (le téléphone sait que la télé est connectée). */
    private boolean handle(Socket c) throws Exception {
        InputStream in = c.getInputStream();
        ByteArrayOutputStream head = new ByteArrayOutputStream();
        int b;
        while (head.size() < 8192 && (b = in.read()) >= 0) {
            head.write(b);
            byte[] h = head.toByteArray();
            int n = h.length;
            if (n >= 4 && h[n - 4] == '\r' && h[n - 3] == '\n' && h[n - 2] == '\r' && h[n - 1] == '\n') break;
        }
        String[] lines = new String(head.toByteArray(), StandardCharsets.ISO_8859_1).split("\r\n");
        String[] first = lines[0].split(" ");
        if (first.length < 2) return false;
        String path = first[1], query = null;
        int qi = path.indexOf('?');
        if (qi >= 0) { query = path.substring(qi + 1); path = path.substring(0, qi); }
        String t = form(query).get("t");
        if (!sameToken(t, token)) { reply(c, 403, "text/plain; charset=utf-8", "Lien expiré"); return false; }
        if ("GET".equals(first[0]) && "/".equals(path)) {
            reply(c, 200, "text/html; charset=utf-8", page().replace("%T%", t).replace("%L%", logo));
            notifyListeners("phone", new JSObject());
            return false;
        }
        if ("GET".equals(first[0]) && "/st".equals(path)) {
            String now = state;
            reply(c, 200, "application/json; charset=utf-8", new JSObject().put("s", now).put("m", cause).toString());
            notifyListeners("phone", new JSObject());
            return "ok".equals(now);
        }
        if ("POST".equals(first[0]) && "/s".equals(path)) {
            int len = 0;
            for (String l : lines) if (l.toLowerCase().startsWith("content-length:")) len = Integer.parseInt(l.substring(15).trim());
            if (len <= 0 || len > 8192) { reply(c, 400, "text/plain; charset=utf-8", "Demande refusée"); return false; }
            byte[] body = new byte[len];
            int got = 0, n;
            while (got < len && (n = in.read(body, got, len - got)) > 0) got += n;
            Map<String, String> f = form(new String(body, 0, got, StandardCharsets.UTF_8));
            String sv = f.get("server"), us = f.get("user"), pw = f.get("pass");
            if (sv == null || sv.trim().isEmpty()) { reply(c, 400, "text/plain; charset=utf-8", "Demande refusée"); return false; }
            state = "wait";
            reply(c, 200, "text/plain; charset=utf-8", "ok");
            notifyListeners("pair", new JSObject().put("server", sv.trim()).put("user", us == null ? "" : us.trim()).put("pass", pw == null ? "" : pw));
            return false;
        }
        reply(c, 404, "text/plain; charset=utf-8", "Introuvable");
        return false;
    }

    private static void reply(Socket c, int code, String type, String body) throws Exception {
        byte[] data = body.getBytes(StandardCharsets.UTF_8);
        String head = "HTTP/1.1 " + code + " X\r\nContent-Type: " + type + "\r\nContent-Length: " + data.length
            + "\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n";
        OutputStream out = c.getOutputStream();
        out.write(head.getBytes(StandardCharsets.ISO_8859_1));
        out.write(data);
        out.flush();
    }
}
