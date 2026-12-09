package com.cocolegeek.flux;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.RectF;
import android.view.View;

/** Icônes dessinées à la main (pas de police ni d'image : rendu identique sur Pixel, TV et tablette). */
class Icon extends View {
    static final int PLAY = 0, PAUSE = 1, PREV = 2, NEXT = 3, BACK = 4, SEEK_BACK = 5, SEEK_FWD = 6, GEAR = 7, CC = 8, ASPECT = 9, LIST = 10, REPLAY = 11, FORWARD = 12, LOCK = 13;
    int kind;
    boolean sel;
    int ink = Color.WHITE;
    final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    final Path path = new Path();
    final RectF r = new RectF();

    Icon(Context c, int kind) {
        super(c);
        this.kind = kind;
        setFocusable(true);
        setClickable(true);
    }

    @Override
    protected void onFocusChanged(boolean gained, int direction, android.graphics.Rect previouslyFocusedRect) {
        super.onFocusChanged(gained, direction, previouslyFocusedRect);
        animate().scaleX(gained ? 1.14f : 1f).scaleY(gained ? 1.14f : 1f).setDuration(110).start();
        invalidate();
    }

    void set(int k) {
        if (k != kind) {
            kind = k;
            invalidate();
        }
    }

    private void stroke(float w) {
        p.setStyle(Paint.Style.STROKE);
        p.setStrokeWidth(w);
        p.setStrokeCap(Paint.Cap.ROUND);
        p.setStrokeJoin(Paint.Join.ROUND);
    }

    private void fill() {
        p.setStyle(Paint.Style.FILL);
    }

    private void label(Canvas c, String t, float x, float y, float size) {
        fill();
        p.setTextSize(size);
        p.setTextAlign(Paint.Align.CENTER);
        p.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        c.drawText(t, x, y, p);
    }

    @Override
    protected void onDraw(Canvas c) {
        float s = Math.min(getWidth(), getHeight()) / 24f;
        c.save();
        c.translate((getWidth() - 24 * s) / 2f, (getHeight() - 24 * s) / 2f);
        c.scale(s, s);
        // Sélection très lisible à la télécommande : disque blanc plein, pictogramme sombre (et léger zoom).
        sel = isFocused() || isPressed();
        if (sel) {
            p.setColor(Color.WHITE);
            fill();
            c.drawCircle(12, 12, 12, p);
        }
        ink = sel ? 0xFF0B0C11 : Color.WHITE;
        p.setColor(ink);
        fill();
        path.reset();
        switch (kind) {
            case PLAY:
                path.moveTo(8, 5); path.lineTo(19, 12); path.lineTo(8, 19); path.close();
                c.drawPath(path, p);
                break;
            case PAUSE:
                r.set(6.5f, 5, 10.5f, 19); c.drawRoundRect(r, 1, 1, p);
                r.set(13.5f, 5, 17.5f, 19); c.drawRoundRect(r, 1, 1, p);
                break;
            case PREV:
                r.set(6, 5.5f, 8.4f, 18.5f); c.drawRect(r, p);
                path.moveTo(19, 5.5f); path.lineTo(9.5f, 12); path.lineTo(19, 18.5f); path.close();
                c.drawPath(path, p);
                break;
            case NEXT:
                r.set(15.6f, 5.5f, 18, 18.5f); c.drawRect(r, p);
                path.moveTo(5, 5.5f); path.lineTo(14.5f, 12); path.lineTo(5, 18.5f); path.close();
                c.drawPath(path, p);
                break;
            case BACK:
                stroke(2.6f);
                path.moveTo(15, 5); path.lineTo(8, 12); path.lineTo(15, 19);
                c.drawPath(path, p);
                break;
            case SEEK_BACK:
                path.moveTo(12, 5); path.lineTo(4, 10); path.lineTo(12, 15); path.close();
                path.moveTo(20, 5); path.lineTo(12, 10); path.lineTo(20, 15); path.close();
                c.drawPath(path, p);
                label(c, "10", 12, 22, 6.6f);
                break;
            case SEEK_FWD:
                path.moveTo(4, 5); path.lineTo(12, 10); path.lineTo(4, 15); path.close();
                path.moveTo(12, 5); path.lineTo(20, 10); path.lineTo(12, 15); path.close();
                c.drawPath(path, p);
                label(c, "10", 12, 22, 6.6f);
                break;
            case GEAR:
                for (int i = 0; i < 8; i++) {
                    c.save();
                    c.rotate(i * 45, 12, 12);
                    r.set(10.5f, 2.6f, 13.5f, 6.2f);
                    c.drawRoundRect(r, 0.8f, 0.8f, p);
                    c.restore();
                }
                stroke(2.4f);
                c.drawCircle(12, 12, 5.3f, p);
                break;
            case CC:
                // Bulle pleine avec deux rangées de tirets (comme « Audio et sous-titres » sur Netflix)
                r.set(2.6f, 3.6f, 21.4f, 16.4f);
                c.drawRoundRect(r, 2.6f, 2.6f, p);
                path.moveTo(6, 15.5f); path.lineTo(6, 20.6f); path.lineTo(11.2f, 15.5f); path.close();
                c.drawPath(path, p);
                p.setColor(sel ? Color.WHITE : 0xFF111111);
                stroke(1.7f);
                path.reset();
                path.moveTo(6.2f, 8); path.lineTo(10.4f, 8);
                path.moveTo(12.4f, 8); path.lineTo(17.6f, 8);
                path.moveTo(6.2f, 11.6f); path.lineTo(8.8f, 11.6f);
                path.moveTo(10.8f, 11.6f); path.lineTo(17.8f, 11.6f);
                c.drawPath(path, p);
                p.setColor(ink);
                fill();
                break;
            case LIST:
                stroke(2.2f);
                path.moveTo(9, 7); path.lineTo(20, 7);
                path.moveTo(9, 12); path.lineTo(20, 12);
                path.moveTo(9, 17); path.lineTo(20, 17);
                c.drawPath(path, p);
                fill();
                c.drawCircle(4.8f, 7, 1.5f, p);
                c.drawCircle(4.8f, 12, 1.5f, p);
                c.drawCircle(4.8f, 17, 1.5f, p);
                break;
            case REPLAY:
            case FORWARD:
                // Flèche circulaire avec « 10 » (tracé sur une grille de 48)
                c.save();
                c.scale(0.5f, 0.5f);
                stroke(3.2f);
                r.set(9, 9.5f, 39, 39.5f);
                if (kind == REPLAY) {
                    path.arcTo(r, -90, 296.6f);
                    path.moveTo(27, 3.5f); path.lineTo(20.5f, 9.5f); path.lineTo(27, 15.5f);
                } else {
                    path.arcTo(r, -90, -296.6f);
                    path.moveTo(21, 3.5f); path.lineTo(27.5f, 9.5f); path.lineTo(21, 15.5f);
                }
                c.drawPath(path, p);
                label(c, "10", 24, 30.5f, 15f);
                c.restore();
                break;
            case LOCK:
                stroke(2f);
                r.set(5.5f, 10.5f, 18.5f, 20f);
                c.drawRoundRect(r, 2, 2, p);
                path.moveTo(8.5f, 10.5f);
                path.lineTo(8.5f, 8);
                r.set(8.5f, 4.5f, 15.5f, 11.5f);
                path.arcTo(r, 180, 180);
                path.lineTo(15.5f, 10.5f);
                c.drawPath(path, p);
                break;
            case ASPECT:
                stroke(2.2f);
                path.moveTo(4, 9); path.lineTo(4, 4); path.lineTo(9, 4);
                path.moveTo(15, 4); path.lineTo(20, 4); path.lineTo(20, 9);
                path.moveTo(4, 15); path.lineTo(4, 20); path.lineTo(9, 20);
                path.moveTo(20, 15); path.lineTo(20, 20); path.lineTo(15, 20);
                c.drawPath(path, p);
                break;
            default:
                break;
        }
        c.restore();
    }
}
