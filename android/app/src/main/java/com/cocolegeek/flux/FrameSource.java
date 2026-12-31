package com.cocolegeek.flux;

import android.media.MediaDataSource;
import android.util.LruCache;
import androidx.annotation.RequiresApi;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Film lu à la demande pour en tirer des images (Frames) : la connexion n'existe que le temps d'une lecture (`rest` la ferme), l'adresse finale
 * (après redirection) et les morceaux déjà lus sont gardés. L'extracteur reste ainsi ouvert pendant tout le film sans occuper le serveur.
 */
@RequiresApi(23)
final class FrameSource extends MediaDataSource {
    private static final int BLOCK = 64 * 1024;
    private final String first, agent;
    private final LruCache<Long, byte[]> blocks = new LruCache<>(128); // 8 Mo
    private String url;
    private long size = -1, at;
    private HttpURLConnection con;
    private InputStream in;
    private boolean closed;
    int calls, reads; // pour le journal
    long bytes;

    FrameSource(String uri, String agent) {
        first = url = uri;
        this.agent = agent;
    }

    @Override
    public synchronized int readAt(long pos, byte[] out, int off, int len) throws IOException {
        if (len == 0) return 0;
        reads++;
        int done = 0;
        while (done < len) {
            if (size >= 0 && pos + done >= size) break;
            byte[] b = block((pos + done) / BLOCK);
            int from = (int) ((pos + done) % BLOCK), n = Math.min(len - done, b.length - from);
            if (n <= 0) break;
            System.arraycopy(b, from, out, off + done, n);
            done += n;
        }
        return done == 0 ? -1 : done;
    }

    @Override
    public synchronized long getSize() throws IOException {
        if (size < 0) open(0);
        return size;
    }

    private byte[] block(long n) throws IOException {
        byte[] b = blocks.get(n);
        if (b != null) return b;
        long start = n * BLOCK;
        // Un peu plus loin dans le flux ouvert : on avance ; sinon nouvelle demande au bon endroit.
        if (in == null || start < at || start - at > 6 * BLOCK) open(start);
        while (true) {
            long k = at / BLOCK;
            b = new byte[BLOCK];
            int got = 0;
            while (got < BLOCK) {
                int r = in.read(b, got, BLOCK - got);
                if (r < 0) break;
                got += r;
            }
            at += got;
            bytes += got;
            if (got < BLOCK) {
                boolean end = size < 0 || at >= size;
                rest();
                if (!end) throw new IOException("coupure");
                b = java.util.Arrays.copyOf(b, got);
            }
            blocks.put(k, b);
            if (k == n) return b;
            if (in == null) return new byte[0];
        }
    }

    private void open(long start) throws IOException {
        rest();
        if (closed) throw new IOException("fermé");
        try {
            connect(start);
        } catch (IOException e) {
            rest();
            // Adresse finale périmée (jeton) : on repart de celle du film.
            if (url.equals(first)) throw e;
            url = first;
            connect(start);
        }
    }

    private void connect(long start) throws IOException {
        for (int hop = 0; hop < 6; hop++) {
            calls++;
            con = (HttpURLConnection) new URL(url).openConnection();
            con.setInstanceFollowRedirects(false);
            con.setConnectTimeout(6000);
            con.setReadTimeout(6000);
            if (agent != null) con.setRequestProperty("User-Agent", agent);
            con.setRequestProperty("Accept-Encoding", "identity");
            con.setRequestProperty("Range", "bytes=" + start + "-");
            int code = con.getResponseCode();
            if (code >= 300 && code < 400 && con.getHeaderField("Location") != null) {
                url = new URL(new URL(url), con.getHeaderField("Location")).toString();
                con.disconnect();
                continue;
            }
            if (code != 206 && !(code == 200 && start == 0)) throw new IOException("HTTP " + code);
            String range = con.getHeaderField("Content-Range");
            int slash = range == null ? -1 : range.lastIndexOf('/');
            if (slash >= 0 && !range.endsWith("*")) {
                try { size = Long.parseLong(range.substring(slash + 1).trim()); } catch (NumberFormatException ignored) { }
            } else if (size < 0 && start == 0) {
                try { size = Long.parseLong(String.valueOf(con.getHeaderField("Content-Length"))); } catch (NumberFormatException ignored) { }
            }
            in = con.getInputStream();
            at = start;
            return;
        }
        throw new IOException("trop de redirections");
    }

    /** Rend la connexion au serveur ; la lecture suivante en rouvrira une. */
    synchronized void rest() {
        if (con != null) con.disconnect();
        con = null;
        in = null;
    }

    @Override
    public synchronized void close() {
        closed = true;
        rest();
        blocks.evictAll();
    }
}
