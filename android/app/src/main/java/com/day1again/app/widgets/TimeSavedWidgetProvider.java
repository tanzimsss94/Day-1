package com.day1again.app.widgets;

import android.content.Context;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class TimeSavedWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_time);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.secondary);
        views.setTextColor(R.id.widget_kicker, palette.secondary);
        views.setTextColor(R.id.widget_primary_value, palette.textPrimary);
        views.setTextColor(R.id.widget_habit_label, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "বাঁচানো সময়" : "TIME RECLAIMED");

        if (habit == null) {
            views.setTextViewText(R.id.widget_primary_value, "0m");
            views.setTextViewText(R.id.widget_habit_label, emptyTitle(snap));
            views.setOnClickPendingIntent(
                    R.id.widget_content,
                    createDeepLinkPendingIntent(context, appWidgetId, 3, "home", "")
            );
            return views;
        }

        WidgetDataCalculator.LiveHabitMetrics m = WidgetDataCalculator.computeMetrics(habit, nowMs, snap.language);
        views.setTextViewText(
                R.id.widget_primary_value,
                WidgetDataCalculator.formatDurationCompact(m.timeSavedMinutes, snap.language)
        );
        views.setTextViewText(R.id.widget_habit_label, habit.name);
        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 3, "home", habit.id)
        );
        return views;
    }
}
