package com.day1again.app.widgets;

import android.content.Context;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class MoneySavedWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_money);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setTextColor(R.id.widget_kicker, palette.primary);
        views.setTextColor(R.id.widget_primary_value, palette.textPrimary);
        views.setTextColor(R.id.widget_habit_label, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "সঞ্চিত অর্থ" : "MONEY SAVED");

        if (habit == null) {
            views.setTextViewText(R.id.widget_primary_value, "$0.00");
            views.setTextViewText(R.id.widget_habit_label, emptyTitle(snap));
            views.setOnClickPendingIntent(
                    R.id.widget_content,
                    createDeepLinkPendingIntent(context, appWidgetId, 2, "home", "")
            );
            return views;
        }

        WidgetDataCalculator.LiveHabitMetrics m = WidgetDataCalculator.computeMetrics(habit, nowMs, snap.language);
        views.setTextViewText(R.id.widget_primary_value, WidgetDataCalculator.formatMoney(m.moneySaved, habit.currency));
        views.setTextViewText(
                R.id.widget_habit_label,
                habit.name + " · " + (isBn ? ("দিন " + m.dayNumber) : ("Day " + m.dayNumber))
        );
        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 2, "rewards", habit.id)
        );
        return views;
    }
}
