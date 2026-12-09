package com.cocolegeek.flux;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.view.View;

/** Barre de progression : fine, rouge, avec zone déjà chargée et poignée. */
class Bar extends View {
    float frac;
    float buffered;
    boolean big;
    boolean red;
    float thin = 4, thick = 6, knob = 6.5f, knobBig = 9; // épaisseurs et poignée en dp (plus grosses pour la télévision, films et séries)
    final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    final RectF rect = new RectF();

    Bar(Context c) {
        super(c);
    }

    @Override
    protected void onDraw(Canvas canvas) {
        float d = getResources().getDisplayMetrics().density;
        float w = getWidth();
        float cy = getHeight() / 2f;
        float h = (big ? thick : thin) * d / 2f;
        paint.setColor(0x44FFFFFF);
        rect.set(0, cy - h, w, cy + h);
        canvas.drawRoundRect(rect, h, h, paint);
        paint.setColor(0x66FFFFFF);
        rect.set(0, cy - h, w * buffered, cy + h);
        canvas.drawRoundRect(rect, h, h, paint);
        paint.setColor(PlayerActivity.RED);
        rect.set(0, cy - h, w * frac, cy + h);
        canvas.drawRoundRect(rect, h, h, paint);
        paint.setColor(red ? PlayerActivity.RED : Color.WHITE);
        canvas.drawCircle(Math.max(h, Math.min(w - h, w * frac)), cy, (big ? knobBig : knob) * d, paint);
    }
}
