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
    private static final String PAGE = "<!doctype html><html lang=fr><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><meta name=referrer content=no-referrer><meta name=theme-color content='#0b0c11'><title>Potimarron TV</title><style>*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.25rem;color:#fff;font:16px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:radial-gradient(80% 50% at 15% 0%,rgba(238,28,37,.28),transparent 70%),radial-gradient(70% 50% at 95% 100%,rgba(238,28,37,.2),transparent 70%),#0b0c11}.card{width:100%;max-width:24rem;padding:2rem 1.5rem;border-radius:1.2rem;background:rgba(22,23,32,.86);border:1px solid rgba(255,255,255,.08);box-shadow:0 20px 60px rgba(0,0,0,.5)}.brand{text-align:center;margin-bottom:1.6rem}.brand img{width:4.2rem;height:4.2rem;display:block;margin:0 auto .8rem}.wm{display:inline-flex;align-items:center;font-weight:700;letter-spacing:.12em;font-size:1.2rem}.wm i{font-style:normal;margin-left:.55em;padding:.3em .55em;border-radius:.42em;background:linear-gradient(135deg,#ff4b3a,#c10f1a);font-size:.6em;letter-spacing:.1em}.sub{margin:.5rem 0 0;color:#9a9ca6;font-size:.95rem}.f{position:relative;margin-bottom:.75rem}input{display:block;width:100%;height:3.3rem;padding:0 1.1rem;border-radius:.8rem;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#fff;font:inherit;outline:0;transition:border-color .15s,background .15s}input::placeholder{color:#8b8d99}input:focus{border-color:rgba(255,255,255,.8);background:rgba(255,255,255,.11)}.f input.pw{padding-right:3.4rem}.eye{position:absolute;top:0;right:0;width:3.3rem;height:3.3rem;border:0;background:none;color:#9a9ca6;display:flex;align-items:center;justify-content:center}.eye svg{width:1.4rem;height:1.4rem}.eye .bar{opacity:0}.eye.on .bar{opacity:1}.eye.on{color:#fff}button.go{display:block;width:100%;height:3.4rem;margin-top:1.1rem;border:0;border-radius:.8rem;background:linear-gradient(135deg,#ff3a46,#d3111b);color:#fff;font:inherit;font-weight:700;box-shadow:0 .5rem 1.4rem rgba(238,28,37,.35);transition:transform .1s,opacity .2s}button.go:active{transform:scale(.98)}button.go:disabled{opacity:.6}.ok{text-align:center}.ok .c{width:4.2rem;height:4.2rem;margin:0 auto 1.1rem;border-radius:50%;background:rgba(60,200,120,.16);display:flex;align-items:center;justify-content:center}.ok svg{width:2rem;height:2rem;stroke:#3cc878;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.ok h1{margin:0;font-size:1.3rem}</style></head><body><form class=card method=post action='/s?t=%T%' onsubmit=\"var b=this.querySelector('button.go');b.disabled=true;b.textContent='Envoi…'\"><div class=brand><img src='%L%' alt=''><span class=wm>POTIMARRON<i>TV</i></span><p class=sub>Connecte ton abonnement IPTV</p></div><div class=f><input name=server placeholder='URL du serveur ou lien M3U' inputmode=url autocapitalize=off autocorrect=off spellcheck=false autocomplete=off required></div><div class=f><input name=user placeholder=\"Nom d'utilisateur\" autocapitalize=off autocorrect=off spellcheck=false autocomplete=off required></div><div class=f><input class=pw id=pw name=pass placeholder='Mot de passe' type=password autocapitalize=off autocorrect=off spellcheck=false autocomplete=off required><button type=button class=eye aria-label='Afficher le mot de passe' onclick=\"var i=document.getElementById('pw'),s=i.type=='password';i.type=s?'text':'password';this.classList.toggle('on',s)\"><svg viewBox='0 0 24 24' fill=none stroke=currentColor stroke-width=2 stroke-linecap=round stroke-linejoin=round><path d='M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z'/><circle cx=12 cy=12 r=3 /><path class=bar d='M3 3l18 18'/></svg></button></div><button class=go>Envoyer à la télé</button></form></body></html>";
    private static final String DONE = "<!doctype html><html lang=fr><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><meta name=referrer content=no-referrer><meta name=theme-color content='#0b0c11'><title>Potimarron TV</title><style>*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.25rem;color:#fff;font:16px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:radial-gradient(80% 50% at 15% 0%,rgba(238,28,37,.28),transparent 70%),radial-gradient(70% 50% at 95% 100%,rgba(238,28,37,.2),transparent 70%),#0b0c11}.card{width:100%;max-width:24rem;padding:2rem 1.5rem;border-radius:1.2rem;background:rgba(22,23,32,.86);border:1px solid rgba(255,255,255,.08);box-shadow:0 20px 60px rgba(0,0,0,.5)}.brand{text-align:center;margin-bottom:1.6rem}.brand img{width:4.2rem;height:4.2rem;display:block;margin:0 auto .8rem}.wm{display:inline-flex;align-items:center;font-weight:700;letter-spacing:.12em;font-size:1.2rem}.wm i{font-style:normal;margin-left:.55em;padding:.3em .55em;border-radius:.42em;background:linear-gradient(135deg,#ff4b3a,#c10f1a);font-size:.6em;letter-spacing:.1em}.sub{margin:.5rem 0 0;color:#9a9ca6;font-size:.95rem}.f{position:relative;margin-bottom:.75rem}input{display:block;width:100%;height:3.3rem;padding:0 1.1rem;border-radius:.8rem;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.07);color:#fff;font:inherit;outline:0;transition:border-color .15s,background .15s}input::placeholder{color:#8b8d99}input:focus{border-color:rgba(255,255,255,.8);background:rgba(255,255,255,.11)}.f input.pw{padding-right:3.4rem}.eye{position:absolute;top:0;right:0;width:3.3rem;height:3.3rem;border:0;background:none;color:#9a9ca6;display:flex;align-items:center;justify-content:center}.eye svg{width:1.4rem;height:1.4rem}.eye .bar{opacity:0}.eye.on .bar{opacity:1}.eye.on{color:#fff}button.go{display:block;width:100%;height:3.4rem;margin-top:1.1rem;border:0;border-radius:.8rem;background:linear-gradient(135deg,#ff3a46,#d3111b);color:#fff;font:inherit;font-weight:700;box-shadow:0 .5rem 1.4rem rgba(238,28,37,.35);transition:transform .1s,opacity .2s}button.go:active{transform:scale(.98)}button.go:disabled{opacity:.6}.ok{text-align:center}.ok .c{width:4.2rem;height:4.2rem;margin:0 auto 1.1rem;border-radius:50%;background:rgba(60,200,120,.16);display:flex;align-items:center;justify-content:center}.ok svg{width:2rem;height:2rem;stroke:#3cc878;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.ok h1{margin:0;font-size:1.3rem}</style></head><body><div class='card ok'><div class=c><svg viewBox='0 0 24 24'><path d='M5 12.5l4.5 4.5L19 7.5'/></svg></div><h1>C'est envoyé</h1><p class=sub>Regarde ta télé.</p></div></body></html>";

    private volatile ServerSocket server;
    private volatile String token;
    private volatile String logo = "";

    @PluginMethod
    public synchronized void start(PluginCall call) {
        stopServer();
        try {
            byte[] raw = new byte[9];
            new SecureRandom().nextBytes(raw);
            StringBuilder sb = new StringBuilder();
            for (byte b : raw) sb.append(String.format("%02x", b));
            token = sb.toString();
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
        if ("GET".equals(first[0]) && "/".equals(path)) { reply(c, 200, "text/html; charset=utf-8", PAGE.replace("%T%", t).replace("%L%", logo));
            notifyListeners("phone", new JSObject());
            return false; }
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
