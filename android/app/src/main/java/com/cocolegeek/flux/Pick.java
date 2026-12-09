package com.cocolegeek.flux;

import androidx.media3.common.Tracks;

/** Piste choisie dans la boîte « Audio et sous-titres » (appliquée seulement avec « Appliquer »). */
class Pick {
    final Tracks.Group group;
    final int track;

    Pick(Tracks.Group group, int track) {
        this.group = group;
        this.track = track;
    }
}
