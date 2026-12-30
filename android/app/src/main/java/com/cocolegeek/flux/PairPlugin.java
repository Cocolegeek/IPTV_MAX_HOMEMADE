package com.cocolegeek.flux;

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

/**
 * Remplissage de l'écran de connexion depuis un téléphone : petit serveur HTTP sur le réseau local, ouvert seulement
 * pendant cet écran. Le QR code porte un jeton à usage unique ; une seule réponse est acceptée, puis le serveur se ferme.
 * Rien ne passe par un service extérieur et rien n'est écrit dans les journaux.
 */
@CapacitorPlugin(name = "Pair")
public class PairPlugin extends Plugin {
    private static final String PAGE = "<!doctype html><html lang=fr><head><meta charset=utf-8>"
        + "<meta name=viewport content='width=device-width,initial-scale=1'><meta name=referrer content=no-referrer>"
        + "<title>Potimarron TV</title><style>"
        + "body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0c11;color:#fff;font:16px system-ui,sans-serif}"
        + "form{width:100%;max-width:24rem;padding:1.5rem}h1{font-size:1.3rem;margin:0 0 1.2rem;text-align:center}"
        + "input,button{display:block;width:100%;box-sizing:border-box;margin:0 0 .75rem;padding:.9rem 1rem;border-radius:.6rem;border:1px solid #3a3c48;background:#1a1b24;color:#fff;font:inherit}"
        + "button{background:#ee1c25;border:0;font-weight:700}</style></head><body>"
        + "<form method=post action='/s?t=%T%'><h1>Potimarron TV</h1>"
        + "<input name=server placeholder='URL du serveur ou lien M3U' inputmode=url autocapitalize=off autocorrect=off spellcheck=false required>"
        + "<input name=user placeholder=\"Nom d'utilisateur\" autocapitalize=off autocorrect=off spellcheck=false required>"
        + "<input name=pass placeholder='Mot de passe' type=password autocapitalize=off autocorrect=off spellcheck=false required>"
        + "<button>Envoyer à la télé</button></form></body></html>";
    private static final String DONE = "<!doctype html><html lang=fr><head><meta charset=utf-8>"
        + "<meta name=viewport content='width=device-width,initial-scale=1'><title>Potimarron TV</title></head>"
        + "<body style='margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0c11;color:#fff;font:1.2rem system-ui,sans-serif'>"
        + "<p>C'est envoyé.</p></body></html>";

    private volatile ServerSocket server;
    private volatile String token;

    @PluginMethod
    public synchronized void start(PluginCall call) {
        stopServer();
        try {
            byte[] raw = new byte[9];
            new SecureRandom().nextBytes(raw);
            StringBuilder sb = new StringBuilder();
            for (byte b : raw) sb.append(String.format("%02x", b));
            token = sb.toString();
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

    private void serve(ServerSocket s) {
        while (server == s) {
            try (Socket c = s.accept()) {
                c.setSoTimeout(4000);
                if (handle(c)) { stopServer(); return; }
            } catch (Exception e) {
                if (server != s) return;
            }
        }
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

    /** Traite une requête ; vrai quand les accès ont été reçus (le serveur se ferme alors). */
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
        if ("GET".equals(first[0]) && "/".equals(path)) { reply(c, 200, "text/html; charset=utf-8", PAGE.replace("%T%", t)); return false; }
        if ("POST".equals(first[0]) && "/s".equals(path)) {
            int len = 0;
            for (String l : lines) if (l.toLowerCase().startsWith("content-length:")) len = Integer.parseInt(l.substring(15).trim());
            if (len <= 0 || len > 8192) { reply(c, 400, "text/plain; charset=utf-8", "Demande refusée"); return false; }
            byte[] body = new byte[len];
            int got = 0, n;
            while (got < len && (n = in.read(body, got, len - got)) > 0) got += n;
            Map<String, String> f = form(new String(body, 0, got, StandardCharsets.UTF_8));
            String sv = f.get("server"), us = f.get("user"), pw = f.get("pass");
            if (sv == null || us == null || pw == null) { reply(c, 400, "text/plain; charset=utf-8", "Demande refusée"); return false; }
            reply(c, 200, "text/html; charset=utf-8", DONE);
            notifyListeners("pair", new JSObject().put("server", sv.trim()).put("user", us.trim()).put("pass", pw));
            return true;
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
