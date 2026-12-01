package com.day1again.app.widgets;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class MultiHabitWidgetProvider extends BaseDay1WidgetProvider {

    private static final int[] ROW_IDS = {
            R.id.habit_row_1,
            R.id.habit_row_2,
            R.id.habit_row_3,
            R.id.habit_row_4
    };
    private static final int[] NAME_IDS = {
            R.id.habit_row_1_name,
            R.id.habit_row_2_name,
            R.id.habit_row_3_name,
            R.id.habit_row_4_name
    };
    private static final int[] DAY_IDS = {
            R.id.habit_row_1_day,
            R.id.habit_row_2_day,
            R.id.habit_row_3_day,
            R.id.habit_row_4_day
    };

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_multi_habit);
        views.setTextColor(R.id.widget_kicker, palette.primary);
        views.setTextColor(R.id.widget_header_badge, palette.textSecondary);
        views.setTextColor(R.id.widget_empty_text, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "আমার অভ্যাসসমূহ" : "MY HABITS");
        views.setTextViewText(R.id.widget_header_badge, isBn ? "লাইভ স্ট্রিক" : "Live Streaks");

        if (snap.habits.isEmpty()) {
            views.setViewVisibility(R.id.widget_empty_text, View.VISIBLE);
            views.setTextViewText(R.id.widget_empty_text, emptyTitle(snap) + "\n" + emptySub(snap));
            for (int rowId : ROW_IDS) {
                views.setViewVisibility(rowId, View.GONE);
            }
            views.setOnClickPendingIntent(
                    R.id.widget_content,
                    createDeepLinkPendingIntent(context, appWidgetId, 8, "home", "")
            );
            return views;
        }

        views.setViewVisibility(R.id.widget_empty_text, View.GONE);
        int count = Math.min(4, snap.habits.size());
        for (int i = 0; i < 4; i++) {
            if (i < count) {
                WidgetDataCalculator.HabitSummary item = snap.habits.get(i);
                WidgetDataCalculator.LiveHabitMetrics m = WidgetDataCalculator.computeMetrics(item, nowMs, snap.language);
                views.setViewVisibility(ROW_IDS[i], View.VISIBLE);
                views.setTextColor(NAME_IDS[i], palette.textPrimary);
                views.setTextColor(DAY_IDS[i], palette.primary);
                views.setTextViewText(NAME_IDS[i], item.name);
                views.setTextViewText(DAY_IDS[i], isBn ? ("দিন " + m.dayNumber) : ("Day " + m.dayNumber));
                views.setOnClickPendingIntent(
                        ROW_IDS[i],
                        createDeepLinkPendingIntent(context, appWidgetId, 10 + i, "home", item.id)
                );
            } else {
                views.setViewVisibility(ROW_IDS[i], View.GONE);
            }
        }

        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 8, "home", snap.habits.get(0).id)
        );
        return views;
    }
}
