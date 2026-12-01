package com.day1again.app.widgets;

import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Shader;

public final class WidgetBitmapRenderer {

    private WidgetBitmapRenderer() {}

    public static Bitmap renderBackground(
            int widthPx,
            int heightPx,
            float radiusPx,
            WidgetDataCalculator.PaletteColors palette,
            String bgStyle
    ) {
        int w = Math.max(24, widthPx);
        int h = Math.max(24, heightPx);
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        RectF rect = new RectF(1.5f, 1.5f, w - 1.5f, h - 1.5f);

        Paint fillPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        if ("gradient".equals(bgStyle)) {
            int start = blendColors(palette.bgStart, palette.primary, palette.isLight ? 0.16f : 0.24f);
            int end = blendColors(palette.bgEnd, palette.secondary, palette.isLight ? 0.12f : 0.22f);
            fillPaint.setShader(new LinearGradient(0f, 0f, w, h, start, end, Shader.TileMode.CLAMP));
        } else if ("minimal".equals(bgStyle)) {
            int base = palette.isLight ? Color.argb(232, 248, 250, 252) : Color.argb(215, 13, 18, 32);
            fillPaint.setColor(base);
        } else {
            // solid
            fillPaint.setColor(palette.bgStart);
        }
        canvas.drawRoundRect(rect, radiusPx, radiusPx, fillPaint);

        // Subtle glossy top sheen
        Paint sheen = new Paint(Paint.ANTI_ALIAS_FLAG);
        int topHighlight = palette.isLight ? Color.argb(120, 255, 255, 255) : Color.argb(34, 255, 255, 255);
        sheen.setShader(new LinearGradient(0f, 0f, 0f, h * 0.48f, topHighlight, Color.TRANSPARENT, Shader.TileMode.CLAMP));
        canvas.drawRoundRect(rect, radiusPx, radiusPx, sheen);

        // Border stroke
        Paint borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        borderPaint.setStyle(Paint.Style.STROKE);
        borderPaint.setStrokeWidth(2.2f);
        borderPaint.setColor("gradient".equals(bgStyle)
                ? blendColors(palette.border, palette.primary, 0.35f)
                : palette.border);
        canvas.drawRoundRect(rect, radiusPx, radiusPx, borderPaint);

        return bmp;
    }

    public static Bitmap renderStreakRing(
            int sizePx,
            float progress,
            WidgetDataCalculator.PaletteColors palette
    ) {
        int s = Math.max(80, sizePx);
        Bitmap bmp = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);

        float stroke = Math.max(8f, s * 0.105f);
        float pad = stroke / 2f + 4f;
        RectF oval = new RectF(pad, pad, s - pad, s - pad);

        Paint trackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        trackPaint.setStyle(Paint.Style.STROKE);
        trackPaint.setStrokeWidth(stroke);
        trackPaint.setColor(palette.track);
        canvas.drawArc(oval, 0f, 360f, false, trackPaint);

        float clamped = Math.max(0.06f, Math.min(1f, progress));
        Paint progPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        progPaint.setStyle(Paint.Style.STROKE);
        progPaint.setStrokeWidth(stroke);
        progPaint.setStrokeCap(Paint.Cap.ROUND);
        progPaint.setShader(new LinearGradient(0f, 0f, s, s, palette.primary, palette.secondary, Shader.TileMode.CLAMP));
        canvas.drawArc(oval, -90f, 360f * clamped, false, progPaint);

        return bmp;
    }

    public static Bitmap renderTrophyBar(
            int widthPx,
            int heightPx,
            int percent,
            WidgetDataCalculator.PaletteColors palette
    ) {
        int w = Math.max(120, widthPx);
        int h = Math.max(16, heightPx);
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);
        float r = h / 2f;

        Paint track = new Paint(Paint.ANTI_ALIAS_FLAG);
        track.setColor(palette.track);
        canvas.drawRoundRect(new RectF(0f, 0f, w, h), r, r, track);

        float fillW = Math.max(h, (w * Math.max(0, Math.min(100, percent))) / 100f);
        if (percent == 0) fillW = 0f;
        if (fillW > 0f) {
            Paint fill = new Paint(Paint.ANTI_ALIAS_FLAG);
            fill.setShader(new LinearGradient(0f, 0f, w, 0f, palette.primary, palette.secondary, Shader.TileMode.CLAMP));
            canvas.drawRoundRect(new RectF(0f, 0f, fillW, h), r, r, fill);
        }
        return bmp;
    }

    public static Bitmap renderWeeklyChart(
            int widthPx,
            int heightPx,
            float[] hours7,
            String[] labels7,
            WidgetDataCalculator.PaletteColors palette
    ) {
        int w = Math.max(240, widthPx);
        int h = Math.max(140, heightPx);
        Bitmap bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bmp);

        float labelHeight = 28f;
        float topPad = 14f;
        float chartBottom = h - labelHeight;
        float chartHeight = Math.max(40f, chartBottom - topPad);

        float colW = (float) w / 7f;
        float barW = Math.min(34f, colW * 0.54f);

        Paint trackPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        trackPaint.setColor(palette.track);

        Paint barPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        barPaint.setShader(new LinearGradient(0f, topPad, 0f, chartBottom, palette.secondary, palette.primary, Shader.TileMode.CLAMP));

        Paint textPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        textPaint.setColor(palette.textSecondary);
        textPaint.setTextSize(Math.max(18f, h * 0.11f));
        textPaint.setTextAlign(Paint.Align.CENTER);

        for (int i = 0; i < 7; i++) {
            float cx = colW * i + colW / 2f;
            float left = cx - barW / 2f;
            float right = cx + barW / 2f;

            // Subtle background track pill
            canvas.drawRoundRect(new RectF(left, topPad, right, chartBottom), 8f, 8f, trackPaint);

            float ratio = Math.max(0f, Math.min(1f, hours7[i] / 24f));
            if (ratio > 0.01f) {
                float barH = Math.max(10f, chartHeight * ratio);
                canvas.drawRoundRect(new RectF(left, chartBottom - barH, right, chartBottom), 8f, 8f, barPaint);
            }

            canvas.drawText(labels7[i], cx, h - 6f, textPaint);
        }
        return bmp;
    }

    private static int blendColors(int base, int overlay, float ratio) {
        float inv = 1f - ratio;
        int r = Math.round(Color.red(base) * inv + Color.red(overlay) * ratio);
        int g = Math.round(Color.green(base) * inv + Color.green(overlay) * ratio);
        int b = Math.round(Color.blue(base) * inv + Color.blue(overlay) * ratio);
        return Color.rgb(r, g, b);
    }
}
