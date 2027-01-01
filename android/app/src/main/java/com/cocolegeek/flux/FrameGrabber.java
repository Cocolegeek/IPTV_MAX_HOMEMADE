package com.cocolegeek.flux;

import android.graphics.Bitmap;
import android.graphics.SurfaceTexture;
import android.media.MediaCodec;
import android.media.MediaCodecInfo;
import android.media.MediaCodecList;
import android.media.MediaExtractor;
import android.media.MediaFormat;
import android.opengl.EGL14;
import android.opengl.EGLConfig;
import android.opengl.EGLContext;
import android.opengl.EGLDisplay;
import android.opengl.EGLSurface;
import android.opengl.GLES11Ext;
import android.opengl.GLES20;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.view.Surface;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.FloatBuffer;

/**
 * Une image d'un film : saut à l'image clé la plus proche, décodage de cette seule image, réduction par la puce graphique.
 * Remplace MediaMetadataRetriever, qui lit les vingt premières images clés d'un MKV (des dizaines de Mo) avant de rendre la première.
 * Tout se passe sur un seul fil. `rest` libère le décodeur et la carte graphique ; la table du film reste lue.
 */
final class FrameGrabber {
    private final MediaExtractor film = new MediaExtractor();
    private final MediaFormat format;
    private final String mime;
    private final int width, height;
    private MediaCodec codec;
    private Surface surface;
    private SurfaceTexture texture;
    private HandlerThread thread;
    private final Object lock = new Object();
    private boolean arrived;
    private EGLDisplay display = EGL14.EGL_NO_DISPLAY;
    private EGLContext context = EGL14.EGL_NO_CONTEXT;
    private EGLSurface target = EGL14.EGL_NO_SURFACE;
    private int program;
    private ByteBuffer sample;

    FrameGrabber(FrameSource source, int width) throws IOException {
        MediaFormat found = null;
        try {
            film.setDataSource(source);
            for (int i = 0; i < film.getTrackCount() && found == null; i++) {
                MediaFormat f = film.getTrackFormat(i);
                String m = f.getString(MediaFormat.KEY_MIME);
                if (m != null && m.startsWith("video/")) { film.selectTrack(i); found = f; }
            }
            if (found == null) throw new IOException("pas de vidéo");
        } catch (IOException | RuntimeException e) {
            film.release();
            throw e;
        }
        format = found;
        mime = format.getString(MediaFormat.KEY_MIME);
        int w = format.getInteger(MediaFormat.KEY_WIDTH), h = format.getInteger(MediaFormat.KEY_HEIGHT);
        this.width = width;
        height = Math.max(2, Math.min(width * 2, Math.round(width * h / (float) Math.max(1, w))));
        if (!format.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE)) format.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, Math.max(1 << 20, w * h * 3 / 4));
        // Film HDR : l'image d'aperçu est demandée en couleurs ordinaires quand le système sait le faire.
        if (Build.VERSION.SDK_INT >= 31 && format.containsKey(MediaFormat.KEY_COLOR_TRANSFER) && format.getInteger(MediaFormat.KEY_COLOR_TRANSFER) >= MediaFormat.COLOR_TRANSFER_ST2084)
            format.setInteger("color-transfer-request", MediaFormat.COLOR_TRANSFER_SDR_VIDEO);
    }

    /** Se place près de `us` : la table du film est lue, aucune image n'est décodée. */
    void seek(long us) { film.seekTo(us, MediaExtractor.SEEK_TO_CLOSEST_SYNC); }

    /** L'image clé la plus proche, encore compressée. */
    byte[] read(long us) throws IOException {
        seek(us);
        if (sample == null) sample = ByteBuffer.allocateDirect(8 << 20);
        sample.clear();
        int size = film.readSampleData(sample, 0);
        if (size <= 0) throw new IOException("pas d'image ici");
        byte[] b = new byte[size];
        sample.position(0).limit(size);
        sample.get(b);
        return b;
    }

    Bitmap decode(byte[] data) throws IOException {
        if (codec == null) start();
        int size = data.length;
        long limit = System.nanoTime() + 4_000_000_000L;
        synchronized (lock) { arrived = false; }
        boolean sent = false, ended = false;
        MediaCodec.BufferInfo info = new MediaCodec.BufferInfo();
        while (System.nanoTime() < limit) {
            if (!ended) {
                int i = codec.dequeueInputBuffer(10000);
                if (i >= 0 && !sent) {
                    ByteBuffer in = codec.getInputBuffer(i);
                    if (in == null || in.capacity() < size) throw new IOException("image trop lourde");
                    in.clear();
                    in.put(data);
                    codec.queueInputBuffer(i, 0, size, 0, 0);
                    sent = true;
                } else if (i >= 0) {
                    codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM);
                    ended = true;
                }
            }
            int o = codec.dequeueOutputBuffer(info, 10000);
            if (o < 0) continue;
            boolean image = info.size > 0;
            boolean last = (info.flags & MediaCodec.BUFFER_FLAG_END_OF_STREAM) != 0;
            codec.releaseOutputBuffer(o, image);
            if (image) {
                Bitmap b = draw();
                codec.flush();
                return b;
            }
            if (last) break;
        }
        throw new IOException("image non décodée");
    }

    private Bitmap draw() throws IOException {
        synchronized (lock) {
            long until = System.currentTimeMillis() + 1500;
            while (!arrived) {
                long left = until - System.currentTimeMillis();
                if (left <= 0) throw new IOException("image non affichée");
                try { lock.wait(left); } catch (InterruptedException e) { throw new IOException("arrêt"); }
            }
        }
        texture.updateTexImage();
        float[] m = new float[16];
        texture.getTransformMatrix(m);
        GLES20.glViewport(0, 0, width, height);
        GLES20.glUseProgram(program);
        GLES20.glUniformMatrix4fv(GLES20.glGetUniformLocation(program, "m"), 1, false, m, 0);
        // Coin par coin : x, y, u, v. L'image est dessinée tête en bas, car glReadPixels lit de bas en haut.
        FloatBuffer q = ByteBuffer.allocateDirect(64).order(ByteOrder.nativeOrder()).asFloatBuffer();
        q.put(new float[] {-1, -1, 0, 1, 1, -1, 1, 1, -1, 1, 0, 0, 1, 1, 1, 0});
        int p = GLES20.glGetAttribLocation(program, "p"), t = GLES20.glGetAttribLocation(program, "t");
        q.position(0);
        GLES20.glVertexAttribPointer(p, 2, GLES20.GL_FLOAT, false, 16, q);
        GLES20.glEnableVertexAttribArray(p);
        q.position(2);
        GLES20.glVertexAttribPointer(t, 2, GLES20.GL_FLOAT, false, 16, q);
        GLES20.glEnableVertexAttribArray(t);
        GLES20.glDrawArrays(GLES20.GL_TRIANGLE_STRIP, 0, 4);
        ByteBuffer px = ByteBuffer.allocateDirect(width * height * 4).order(ByteOrder.nativeOrder());
        GLES20.glReadPixels(0, 0, width, height, GLES20.GL_RGBA, GLES20.GL_UNSIGNED_BYTE, px);
        if (GLES20.glGetError() != GLES20.GL_NO_ERROR) throw new IOException("puce graphique");
        px.rewind();
        Bitmap b = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
        b.copyPixelsFromBuffer(px);
        return b;
    }

    private void start() throws IOException {
        try {
            display = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY);
            int[] v = new int[2];
            if (!EGL14.eglInitialize(display, v, 0, v, 1)) throw new IOException("EGL");
            EGLConfig[] c = new EGLConfig[1];
            int[] n = new int[1];
            EGL14.eglChooseConfig(display, new int[] {EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8, EGL14.EGL_ALPHA_SIZE, 8,
                    EGL14.EGL_RENDERABLE_TYPE, EGL14.EGL_OPENGL_ES2_BIT, EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT, EGL14.EGL_NONE}, 0, c, 0, 1, n, 0);
            if (n[0] < 1) throw new IOException("EGL");
            context = EGL14.eglCreateContext(display, c[0], EGL14.EGL_NO_CONTEXT, new int[] {EGL14.EGL_CONTEXT_CLIENT_VERSION, 2, EGL14.EGL_NONE}, 0);
            target = EGL14.eglCreatePbufferSurface(display, c[0], new int[] {EGL14.EGL_WIDTH, width, EGL14.EGL_HEIGHT, height, EGL14.EGL_NONE}, 0);
            if (!EGL14.eglMakeCurrent(display, target, target, context)) throw new IOException("EGL");
            program = GLES20.glCreateProgram();
            shader(GLES20.GL_VERTEX_SHADER, "attribute vec4 p, t; uniform mat4 m; varying vec2 c; void main() { gl_Position = p; c = (m * vec4(t.xy, 0., 1.)).xy; }");
            shader(GLES20.GL_FRAGMENT_SHADER, "#extension GL_OES_EGL_image_external : require\nprecision mediump float; varying vec2 c; uniform samplerExternalOES s; void main() { gl_FragColor = vec4(texture2D(s, c).rgb, 1.); }");
            GLES20.glLinkProgram(program);
            int[] id = new int[1];
            GLES20.glGenTextures(1, id, 0);
            GLES20.glBindTexture(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, id[0]);
            GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MIN_FILTER, GLES20.GL_LINEAR);
            GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_MAG_FILTER, GLES20.GL_LINEAR);
            GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_S, GLES20.GL_CLAMP_TO_EDGE);
            GLES20.glTexParameteri(GLES11Ext.GL_TEXTURE_EXTERNAL_OES, GLES20.GL_TEXTURE_WRAP_T, GLES20.GL_CLAMP_TO_EDGE);
            texture = new SurfaceTexture(id[0]);
            thread = new HandlerThread("apercu");
            thread.start();
            texture.setOnFrameAvailableListener(x -> { synchronized (lock) { arrived = true; lock.notifyAll(); } }, new Handler(thread.getLooper()));
            surface = new Surface(texture);
            codec = decoder();
        } catch (IOException | RuntimeException e) {
            rest();
            throw e;
        }
    }

    private void shader(int kind, String code) {
        int s = GLES20.glCreateShader(kind);
        GLES20.glShaderSource(s, code);
        GLES20.glCompileShader(s);
        GLES20.glAttachShader(program, s);
        GLES20.glDeleteShader(s);
    }

    /** Premier décodeur qui accepte : celui de la puce peut être refusé pendant que le film l'occupe, un autre prend alors le relais. */
    private MediaCodec decoder() throws IOException {
        IOException refused = new IOException("aucun décodeur " + mime);
        for (MediaCodecInfo i : new MediaCodecList(MediaCodecList.REGULAR_CODECS).getCodecInfos()) {
            if (i.isEncoder()) continue;
            boolean fits = false;
            for (String t : i.getSupportedTypes()) if (t.equalsIgnoreCase(mime)) fits = true;
            if (!fits) continue;
            MediaCodec c = null;
            try {
                c = MediaCodec.createByCodecName(i.getName());
                c.configure(format, surface, null, 0);
                c.start();
                return c;
            } catch (IOException | RuntimeException e) {
                refused = new IOException(i.getName(), e);
                if (c != null) c.release();
            }
        }
        throw refused;
    }

    void rest() {
        if (codec != null) try { codec.release(); } catch (RuntimeException ignored) { }
        codec = null;
        if (surface != null) surface.release();
        surface = null;
        if (texture != null) texture.release();
        texture = null;
        if (thread != null) thread.quitSafely();
        thread = null;
        if (display != EGL14.EGL_NO_DISPLAY) {
            EGL14.eglMakeCurrent(display, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT);
            if (target != EGL14.EGL_NO_SURFACE) EGL14.eglDestroySurface(display, target);
            if (context != EGL14.EGL_NO_CONTEXT) EGL14.eglDestroyContext(display, context);
            EGL14.eglReleaseThread();
        }
        display = EGL14.EGL_NO_DISPLAY;
        context = EGL14.EGL_NO_CONTEXT;
        target = EGL14.EGL_NO_SURFACE;
        sample = null;
    }

    void close() {
        rest();
        film.release();
    }
}
