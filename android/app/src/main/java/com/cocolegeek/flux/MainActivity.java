package com.cocolegeek.flux;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativePlayerPlugin.class);
        registerPlugin(UpdatePlugin.class);
        super.onCreate(savedInstanceState);
        // Affiches et miniatures : servies depuis le cache dès qu'elles y sont (le réseau seulement si absentes).
        WebView web = getBridge().getWebView();
        if (web != null) {
            web.getSettings().setCacheMode(WebSettings.LOAD_CACHE_ELSE_NETWORK);
            // Le son de l'animation de démarrage doit pouvoir jouer sans toucher l'écran.
            web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        }
    }
}
