package com.cocolegeek.flux;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativePlayerPlugin.class);
        registerPlugin(UpdatePlugin.class);
        registerPlugin(HomeRowPlugin.class);
        registerPlugin(DownloadPlugin.class);
        registerPlugin(PairPlugin.class);
        super.onCreate(savedInstanceState);
        immersive();
        TvMode.frame(this);
        // Affiches et miniatures : servies depuis le cache dès qu'elles y sont (le réseau seulement si absentes).
        WebView web = getBridge().getWebView();
        if (web != null) {
            if (TvMode.on(this)) {
                // Page large de 960 points, comme sur une télévision, quelle que soit la densité de l'écran (voir src/native.js).
                web.getSettings().setUseWideViewPort(true);
                web.getSettings().setLoadWithOverviewMode(true);
                web.getSettings().setTextZoom(100);
            }
            web.setVerticalScrollBarEnabled(false);
            web.setHorizontalScrollBarEnabled(false);
            web.setScrollBarStyle(android.view.View.SCROLLBARS_INSIDE_OVERLAY);
            web.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
            // Le son de l'animation de démarrage doit pouvoir jouer sans toucher l'écran.
            web.getSettings().setMediaPlaybackRequiresUserGesture(false);
            // Image d'attente d'une vidéo : la WebView en dessine une grosse icône « lecture » par défaut ; on la remplace par du transparent.
            web.setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
                @Override
                public android.graphics.Bitmap getDefaultVideoPoster() {
                    return android.graphics.Bitmap.createBitmap(1, 1, android.graphics.Bitmap.Config.ARGB_8888);
                }
            });
        }
    }

    /** Application quittée : la vignette de la page Chaînes rend la connexion. Le lecteur plein écran, lui, l'a déjà reprise. */
    @Override
    public void onStop() {
        MiniPlayer.stop();
        super.onStop();
    }

    static volatile boolean trailerKeys;

    /**
     * Bande-annonce sur TV : le lecteur YouTube ne connaît que le clavier d'ordinateur. OK devient Espace (pause ou bouton choisi),
     * bas / haut deviennent Tab / Maj+Tab (bouton suivant / précédent, dont « Passer » pendant une pub). Gauche / droite reculent et avancent déjà.
     */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (trailerKeys) {
            int k = e.getKeyCode(), to = 0, meta = e.getMetaState();
            if (k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER || k == KeyEvent.KEYCODE_NUMPAD_ENTER) to = KeyEvent.KEYCODE_SPACE;
            else if (k == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE) to = KeyEvent.KEYCODE_K;
            else if (k == KeyEvent.KEYCODE_DPAD_DOWN) to = KeyEvent.KEYCODE_TAB;
            else if (k == KeyEvent.KEYCODE_DPAD_UP) { to = KeyEvent.KEYCODE_TAB; meta |= KeyEvent.META_SHIFT_ON | KeyEvent.META_SHIFT_LEFT_ON; }
            if (to != 0) {
                if (to != KeyEvent.KEYCODE_TAB && e.getRepeatCount() > 0) return true;
                return super.dispatchKeyEvent(new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), to, e.getRepeatCount(), meta, e.getDeviceId(), 0, e.getFlags(), e.getSource()));
            }
        }
        return super.dispatchKeyEvent(e);
    }

    /** Plein écran : l'application passe sous les barres système et autour de l'encoche ; un balayage depuis le bord les fait réapparaître. */
    private void immersive() {
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 28) {
            getWindow().getAttributes().layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }
}
