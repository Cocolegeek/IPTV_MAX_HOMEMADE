package com.cocolegeek.flux;

import android.app.Activity;
import android.app.UiModeManager;
import android.content.Context;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.os.Build;
import android.os.SystemClock;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.InputDevice;
import android.view.KeyCharacterMap;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.FrameLayout;
import androidx.activity.ComponentActivity;

/**
 * Mode TV sur téléphone ou tablette (Réglages, Avancé) : l'interface de la télévision, en paysage, dans une image 16:9 de 960 x 540 points,
 * avec une télécommande (flèches, OK, Retour) dans la bande libre. Sert à essayer la version TV sans allumer la télé. Propre à l'appareil,
 * jamais synchronisé ; sans effet sur une vraie télévision.
 */
final class TvMode {
    private static Boolean on;

    /** Vraie télévision ou boîtier, d'après Android. */
    static boolean real(Context c) {
        UiModeManager ui = (UiModeManager) c.getSystemService(Context.UI_MODE_SERVICE);
        return (ui != null && ui.getCurrentModeType() == Configuration.UI_MODE_TYPE_TELEVISION)
                || c.getPackageManager().hasSystemFeature(PackageManager.FEATURE_LEANBACK);
    }

    static boolean on(Context c) {
        if (on == null) on = !real(c) && c.getSharedPreferences("potimarron", Context.MODE_PRIVATE).getBoolean("tvMode", false);
        return on;
    }

    static void set(Context c, boolean value) {
        c.getSharedPreferences("potimarron", Context.MODE_PRIVATE).edit().putBoolean("tvMode", value).commit();
        on = null;
    }

    /** Élément atteignable à la télécommande. En mode TV l'écran reste tactile : Android n'y garde la sélection que si on le demande. */
    static void focus(View v) {
        v.setFocusable(true);
        if (on(v.getContext())) v.setFocusableInTouchMode(true);
    }

    /** { largeur, hauteur } de l'image de télévision dans un écran w x h : 16:9, en laissant la place de la télécommande. */
    private static int[] area(int w, int h) {
        int tw = Math.round(Math.min(h * 16f / 9f, w - h * 0.36f));
        return new int[] {tw, Math.round(tw * 9f / 16f)};
    }

    /** Lecteur : mêmes proportions que sur une télévision (540 points de haut). */
    static Context wrap(Context c) {
        if (!on(c)) return c;
        DisplayMetrics m = new DisplayMetrics();
        ((WindowManager) c.getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay().getRealMetrics(m);
        Configuration f = new Configuration();
        f.densityDpi = Math.round(area(Math.max(m.widthPixels, m.heightPixels), Math.min(m.widthPixels, m.heightPixels))[1] / 540f * 160f);
        f.fontScale = 1f;
        return c.createConfigurationContext(f);
    }

    /** Place l'écran déjà construit dans l'image 16:9 et ajoute la télécommande à côté. */
    static void frame(Activity a) {
        if (!on(a)) return;
        a.setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        if (Build.VERSION.SDK_INT >= 28) a.getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        ViewGroup content = a.findViewById(android.R.id.content);
        View page = content.getChildAt(0);
        if (page == null) return;
        content.setBackgroundColor(Color.BLACK);
        Remote pad = new Remote(a, page);
        content.addView(pad, new FrameLayout.LayoutParams(0, -1, Gravity.END));
        content.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            int w = r - l, h = b - t;
            if (w <= h) return; // l'écran tourne encore
            int[] z = area(w, h);
            if (page.getLayoutParams().width == z[0] && page.getLayoutParams().height == z[1]) return;
            v.post(() -> {
                page.setLayoutParams(new FrameLayout.LayoutParams(z[0], z[1], Gravity.START | Gravity.CENTER_VERTICAL));
                pad.setLayoutParams(new FrameLayout.LayoutParams(w - z[0], -1, Gravity.END));
            });
        });
    }

    /** Télécommande à l'écran : croix avec OK, et Retour dessous. */
    private static final class Remote extends View {
        private static final int[] KEYS = {KeyEvent.KEYCODE_DPAD_UP, KeyEvent.KEYCODE_DPAD_RIGHT, KeyEvent.KEYCODE_DPAD_DOWN, KeyEvent.KEYCODE_DPAD_LEFT};
        private final Activity a;
        private final View page;
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();
        private final RectF box = new RectF();
        private int key, rep;
        private long downAt;
        private final Runnable again = new Runnable() {
            @Override
            public void run() {
                rep++;
                send(KeyEvent.ACTION_DOWN);
                postDelayed(this, 90);
            }
        };

        Remote(Activity a, View page) {
            super(a);
            this.a = a;
            this.page = page;
            setContentDescription("Télécommande");
        }

        private float big() { return Math.min(getWidth() * 0.44f, getHeight() * 0.3f); }
        private float cx() { return getWidth() / 2f; }
        private float cy() { return getHeight() * 0.44f; }
        private float small() { return big() * 0.36f; }
        private float backY() { return cy() + big() + small() * 1.75f; }

        private int hit(float x, float y) {
            float dx = x - cx(), dy = y - cy(), d = (float) Math.hypot(dx, dy);
            if (d < big() * 0.42f) return KeyEvent.KEYCODE_DPAD_CENTER;
            if (d < big() * 1.15f) return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? KEYS[1] : KEYS[3]) : (dy > 0 ? KEYS[2] : KEYS[0]);
            return Math.hypot(dx, y - backY()) < small() * 1.5f ? KeyEvent.KEYCODE_BACK : 0;
        }

        @Override
        public boolean onTouchEvent(MotionEvent e) {
            int act = e.getActionMasked();
            if (act == MotionEvent.ACTION_DOWN) {
                key = hit(e.getX(), e.getY());
                if (key == 0) return true;
                performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY);
                rep = 0;
                downAt = SystemClock.uptimeMillis();
                invalidate();
                send(KeyEvent.ACTION_DOWN);
                postDelayed(again, 420);
            } else if ((act == MotionEvent.ACTION_UP || act == MotionEvent.ACTION_CANCEL) && key != 0) {
                removeCallbacks(again);
                rep = 0;
                send(KeyEvent.ACTION_UP);
                key = 0;
                invalidate();
            }
            return true;
        }

        @Override
        protected void onDetachedFromWindow() {
            removeCallbacks(again);
            super.onDetachedFromWindow();
        }

        /** Même chemin qu'une vraie touche : l'écran d'abord, puis le déplacement de la sélection et le Retour d'Android. */
        private void send(int action) {
            if (a.isFinishing()) return;
            View f = a.getCurrentFocus();
            if (f == null) page.requestFocus();
            KeyEvent k = new KeyEvent(downAt, SystemClock.uptimeMillis(), action, key, rep, 0, KeyCharacterMap.VIRTUAL_KEYBOARD, 0, KeyEvent.FLAG_FROM_SYSTEM, InputDevice.SOURCE_KEYBOARD | InputDevice.SOURCE_DPAD);
            if (a.getWindow().getDecorView().dispatchKeyEvent(k)) return;
            if (key == KeyEvent.KEYCODE_BACK) {
                if (action == KeyEvent.ACTION_UP && a instanceof ComponentActivity) ((ComponentActivity) a).getOnBackPressedDispatcher().onBackPressed();
                return;
            }
            f = a.getCurrentFocus();
            if (action != KeyEvent.ACTION_DOWN || f == null) return;
            int dir = key == KEYS[0] ? FOCUS_UP : key == KEYS[1] ? FOCUS_RIGHT : key == KEYS[2] ? FOCUS_DOWN : key == KEYS[3] ? FOCUS_LEFT : 0;
            View n = dir == 0 ? null : f.focusSearch(dir);
            if (n != null && n != f) n.requestFocus(dir);
        }

        private void arrow(Canvas c, float x, float y, float s, int turn) {
            c.save();
            c.translate(x, y);
            c.rotate(90 * turn);
            path.reset();
            path.moveTo(-s, s * 0.5f);
            path.lineTo(0, -s * 0.5f);
            path.lineTo(s, s * 0.5f);
            c.drawPath(path, p);
            c.restore();
        }

        @Override
        protected void onDraw(Canvas c) {
            float r = big(), x = cx(), y = cy(), s = small();
            p.setStyle(Paint.Style.FILL);
            p.setColor(0xFF1B1D26);
            c.drawCircle(x, y, r, p);
            for (int i = 0; i < 4; i++) {
                if (key != KEYS[i]) continue;
                p.setColor(0xFF343846);
                box.set(x - r, y - r, x + r, y + r);
                c.drawArc(box, -135 + 90 * i, 90, true, p);
            }
            p.setColor(key == KeyEvent.KEYCODE_DPAD_CENTER ? 0xFF4A4F61 : 0xFF2A2D38);
            c.drawCircle(x, y, r * 0.42f, p);
            p.setColor(key == KeyEvent.KEYCODE_BACK ? 0xFF343846 : 0xFF1B1D26);
            c.drawCircle(x, backY(), s, p);
            p.setColor(0xFFE6E8EE);
            p.setTextAlign(Paint.Align.CENTER);
            p.setTextSize(r * 0.24f);
            p.setFakeBoldText(true);
            c.drawText("OK", x, y + r * 0.085f, p);
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeCap(Paint.Cap.ROUND);
            p.setStrokeJoin(Paint.Join.ROUND);
            p.setStrokeWidth(Math.max(2f, r * 0.035f));
            for (int i = 0; i < 4; i++) {
                double t = Math.toRadians(90 * i - 90);
                arrow(c, x + (float) Math.cos(t) * r * 0.72f, y + (float) Math.sin(t) * r * 0.72f, r * 0.1f, i);
            }
            arrow(c, x - s * 0.06f, backY(), s * 0.34f, 3);
        }
    }
}
