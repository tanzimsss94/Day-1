package com.day1again.app.widgets;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.widget.RemoteViews;

import com.day1again.app.MainActivity;
import com.day1again.app.R;

public abstract class BaseDay1WidgetProvider extends AppWidgetProvider {

    public static final String EXTRA_SCREEN = "day1_widget_screen";
    public static final String EXTRA_HABIT_ID = "day1_widget_habit_id";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        if (appWidgetIds == null) return;
        for (int appWidgetId : appWidgetIds) {
            renderSingleWidget(context, appWidgetManager, appWidgetId);
        }
        WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(
            Context context,
            AppWidgetManager appWidgetManager,
            int appWidgetId,
            Bundle newOptions
    ) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        renderSingleWidget(context, appWidgetManager, appWidgetId);
    }

    @Override
    public void onDeleted(Context context, int[] appWidgetIds) {
        super.onDeleted(context, appWidgetIds);
        if (appWidgetIds != null) {
            for (int id : appWidgetIds) {
                WidgetDataCalculator.deleteWidgetConfig(context, id);
            }
        }
        WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(context);
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(context);
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(context);
    }

    public void renderSingleWidget(
            Context context,
            AppWidgetManager appWidgetManager,
            int appWidgetId
    ) {
        long nowMs = System.currentTimeMillis();
        WidgetDataCalculator.Snapshot snap = WidgetDataCalculator.loadSnapshot(context);
        WidgetDataCalculator.WidgetStyleConfig cfg = WidgetDataCalculator.loadWidgetConfig(context, appWidgetId);
        WidgetDataCalculator.PaletteColors palette = WidgetDataCalculator.resolvePalette(snap, cfg, context);
        WidgetDataCalculator.HabitSummary habit = WidgetDataCalculator.resolveHabit(snap, cfg);

        Bundle opts = appWidgetManager.getAppWidgetOptions(appWidgetId);
        int minWdp = opts != null ? Math.max(110, opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 160)) : 160;
        int minHdp = opts != null ? Math.max(110, opts.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 160)) : 160;

        RemoteViews views = buildRemoteViews(context, appWidgetId, snap, cfg, palette, habit, minWdp, minHdp, nowMs);

        int bgW = Math.min(900, Math.max(220, minWdp * 2));
        int bgH = Math.min(900, Math.max(220, minHdp * 2));
        Bitmap bgBitmap = WidgetBitmapRenderer.renderBackground(bgW, bgH, 36f, palette, cfg.bgStyle);
        views.setImageViewBitmap(R.id.widget_bg_image, bgBitmap);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    protected abstract RemoteViews buildRemoteViews(
            Context context,
            int appWidgetId,
            WidgetDataCalculator.Snapshot snap,
            WidgetDataCalculator.WidgetStyleConfig cfg,
            WidgetDataCalculator.PaletteColors palette,
            WidgetDataCalculator.HabitSummary habit,
            int widthDp,
            int heightDp,
            long nowMs
    );

    protected PendingIntent createDeepLinkPendingIntent(
            Context context,
            int appWidgetId,
            int slot,
            String screen,
            String habitId
    ) {
        Intent intent = new Intent(context, MainActivity.class);
        intent.setAction(Intent.ACTION_VIEW);
        Uri.Builder uri = new Uri.Builder()
                .scheme("day1again")
                .authority("open")
                .appendQueryParameter("screen", screen != null ? screen : "home");
        if (habitId != null && !habitId.isEmpty()) {
            uri.appendQueryParameter("habitId", habitId);
        }
        uri.appendQueryParameter("wid", String.valueOf(appWidgetId));
        intent.setData(uri.build());
        intent.putExtra(EXTRA_SCREEN, screen != null ? screen : "home");
        intent.putExtra(EXTRA_HABIT_ID, habitId != null ? habitId : "");
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);

        int requestCode = appWidgetId * 20 + slot;
        return PendingIntent.getActivity(
                context,
                requestCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
    }

    protected String emptyTitle(WidgetDataCalculator.Snapshot snap) {
        return "bn".equals(snap.language)
                ? "প্রথম অভ্যাস যোগ করুন"
                : "Add your first habit";
    }

    protected String emptySub(WidgetDataCalculator.Snapshot snap) {
        return "bn".equals(snap.language)
                ? "শুরু করতে ট্যাপ করুন"
                : "Tap to start Day 1";
    }
}
