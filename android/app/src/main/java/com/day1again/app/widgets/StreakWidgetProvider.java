package com.day1again.app.widgets;

import android.content.Context;
import android.graphics.Bitmap;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class StreakWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_streak);
        views.setTextColor(R.id.widget_habit_label, palette.textSecondary);
        views.setTextColor(R.id.widget_day_number, palette.textPrimary);
        views.setTextColor(R.id.widget_sub_time, palette.textSecondary);
        views.setTextColor(R.id.widget_footer, palette.textSecondary);

        if (habit == null) {
            Bitmap ring = WidgetBitmapRenderer.renderStreakRing(220, 0.1f, palette);
            views.setImageViewBitmap(R.id.widget_ring_image, ring);
            views.setTextViewText(R.id.widget_habit_label, "Day 1 Again");
            views.setTextViewText(R.id.widget_day_number, "Day 1");
            views.setTextViewText(R.id.widget_sub_time, emptyTitle(snap));
            views.setTextViewText(R.id.widget_footer, emptySub(snap));
            views.setOnClickPendingIntent(
                    R.id.widget_content,
                    createDeepLinkPendingIntent(context, appWidgetId, 1, "home", "")
            );
            return views;
        }

        WidgetDataCalculator.LiveHabitMetrics m = WidgetDataCalculator.computeMetrics(habit, nowMs, snap.language);
        Bitmap ring = WidgetBitmapRenderer.renderStreakRing(240, m.dayProgress, palette);
        views.setImageViewBitmap(R.id.widget_ring_image, ring);
        views.setTextViewText(R.id.widget_habit_label, habit.name);
        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_day_number, isBn ? ("দিন " + m.dayNumber) : ("Day " + m.dayNumber));
        views.setTextViewText(R.id.widget_sub_time, m.hours + "h " + m.minutes + "m");
        views.setTextViewText(
                R.id.widget_footer,
                isBn
                        ? ("চেষ্টা #" + habit.attemptNumber + " · সেরা " + m.bestStreakDays + " দিন")
                        : ("Attempt #" + habit.attemptNumber + " · Best " + m.bestStreakDays + "d")
        );

        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 1, "home", habit.id)
        );
        return views;
    }
}
