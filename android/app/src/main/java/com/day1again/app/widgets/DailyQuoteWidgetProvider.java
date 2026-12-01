package com.day1again.app.widgets;

import android.content.Context;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class DailyQuoteWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_daily_quote);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setTextColor(R.id.widget_kicker, palette.primary);
        views.setTextColor(R.id.widget_quote_body, palette.textPrimary);
        views.setTextColor(R.id.widget_footer, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "আজকের বাণী" : "DAILY QUOTE");
        String quote = WidgetDataCalculator.resolveDailyQuote(snap, nowMs);
        views.setTextViewText(R.id.widget_quote_body, "“" + quote + "”");
        views.setTextViewText(R.id.widget_footer, isBn ? "Day 1 Again · নতুন দিনের শুরু" : "Day 1 Again · Fall. Rise. Day 1 again.");

        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 5, "home", habit != null ? habit.id : "")
        );
        return views;
    }
}
