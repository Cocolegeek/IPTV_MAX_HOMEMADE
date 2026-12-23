package com.cocolegeek.flux;

/**
 * Second moteur vidéo (VLC), choisi dans les réglages ou pris en secours. Tout est hérité de {@link PlayerActivity} :
 * les deux moteurs ont la même interface, seul le moteur change ({@link VlcPlayer}).
 */
public class VlcPlayerActivity extends PlayerActivity {
    @Override
    protected boolean vlcEngine() {
        return true;
    }
}
