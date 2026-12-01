package com.day1again.app.widgets;

import android.content.Context;
import android.graphics.Bitmap;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class WeeklyChartWidgetProvider extends BaseDay1WidgetProvider {

    @Override
    protected RemoteViews buildRemoteViews(
            Context context,
            int appWidgetId,
            WidgetDataCalculator.Snapshot snap,
            WidgetDataCalculator.WidgetStyleConfig cfg,
            WidgetDataCalculator.PaletteColors palette,
            WidgetDataCalculator.HabitSummary habit,
            int widthDp,
            int heightDp,
            long nowMs
    ) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_weekly_chart);
        views.setTextColor(R.id.widget_kicker, palette.primary);
        views.setTextColor(R.id.widget_badge, palette.textPrimary);
        views.setTextColor(R.id.widget_habit_label, palette.textPrimary);
        views.setTextColor(R.id.widget_footer, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "সাপ্তাহিক পরিসংখ্যান" : "WEEKLY CLEAN HOURS");

        if (habit == null) {
            float[] zeros = new float[7];
            String[] labels = WidgetDataCalculator.getWeeklyLabels(nowMs);
            views.setTextViewText(R.id.widget_badge, "Day 1");
            views.setTextViewText(R.id.widget_habit_label, emptyTitle(snap));
            views.setImageViewBitmap(
                    R.id.widget_chart_image,
                    WidgetBitmapRenderer.renderWeeklyChart(460, 220, zeros, labels, palette)
            );
            views.setTextViewText(R.id.widget_footer, emptySub(snap));
            views.setOnClickPendingIntent(
                    R.id.widget_content,
                    createDeepLinkPendingIntent(context, appWidgetId, 9, "home", "")
            );
            return views;
        }

        WidgetDataCalculator.LiveHabitMetrics m = WidgetDataCalculator.computeMetrics(habit, nowMs, snap.language);
        float[] hours = WidgetDataCalculator.computeWeeklyCleanHours(habit, nowMs);
        String[] labels = WidgetDataCalculator.getWeeklyLabels(nowMs);
        int chartW = Math.max(360, widthDp * 2);
        int chartH = Math.max(180, heightDp);
        Bitmap chartBmp = WidgetBitmapRenderer.renderWeeklyChart(chartW, chartH, hours, labels, palette);

        views.setTextViewText(R.id.widget_badge, isBn ? ("দিন " + m.dayNumber) : ("Day " + m.dayNumber));
        views.setTextViewText(R.id.widget_habit_label, habit.name);
        views.setImageViewBitmap(R.id.widget_chart_image, chartBmp);
        views.setTextViewText(
                R.id.widget_footer,
                isBn ? "গত ৭ দিন · বিস্তারিত দেখতে ট্যাপ করুন" : "Last 7 days · Tap for Stats"
        );

        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 9, "stats", habit.id)
        );
        return views;
    }
}
