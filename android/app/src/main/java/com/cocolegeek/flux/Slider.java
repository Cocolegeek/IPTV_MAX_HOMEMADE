package com.cocolegeek.flux;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.view.View;

/** Curseur vertical de luminosité (côté gauche, comme sur Netflix mobile). */
class Slider extends View {
    float frac = 0.5f;
    final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
    final RectF rect = new RectF();

    Slider(Context c) {
        super(c);
    }

    /** Luminosité (0 à 1) pour une ordonnée locale : même course que le dessin. */
    float fracAt(float y) {
        float d = getResources().getDisplayMetrics().density;
        float top = 4 * d;
        float bot = getHeight() - 28 * d;
        return Math.max(0f, Math.min(1f, (bot - y) / Math.max(1f, bot - top)));
    }

    @Override
    protected void onDraw(Canvas canvas) {
        float d = getResources().getDisplayMetrics().density;
        float w = getWidth();
        float h = getHeight();
        float cx = w / 2f;
        float tw = 4 * d;
        float top = 4 * d;
        float bot = h - 28 * d;
        paint.setStyle(Paint.Style.FILL);
        paint.setColor(0x55FFFFFF);
        rect.set(cx - tw / 2, top, cx + tw / 2, bot);
        canvas.drawRoundRect(rect, tw / 2, tw / 2, paint);
        float y = bot - (bot - top) * frac;
        paint.setColor(Color.WHITE);
        rect.set(cx - tw / 2, y, cx + tw / 2, bot);
        canvas.drawRoundRect(rect, tw / 2, tw / 2, paint);
        canvas.drawCircle(cx, y, 7 * d, paint);
        float sy = h - 12 * d;
        canvas.drawCircle(cx, sy, 4 * d, paint);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeWidth(1.6f * d);
        paint.setStrokeCap(Paint.Cap.ROUND);
        for (int i = 0; i < 8; i++) {
            double a = i * Math.PI / 4;
            float cs = (float) Math.cos(a);
            float sn = (float) Math.sin(a);
            canvas.drawLine(cx + cs * 6.5f * d, sy + sn * 6.5f * d, cx + cs * 9 * d, sy + sn * 9 * d, paint);
        }
        paint.setStyle(Paint.Style.FILL);
    }
}
