package com.day1again.app.widgets;

import android.content.Context;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class CravingSosWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_craving_sos);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setTextColor(R.id.widget_primary_value, palette.textPrimary);
        views.setTextColor(R.id.widget_footer, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_primary_value, isBn ? "ক্রেভিং SOS" : "Craving SOS");
        views.setTextViewText(
                R.id.widget_footer,
                isBn ? "শান্ত শ্বাস ও ১০ মি. টাইমার" : "Tap for 10m calm timer"
        );

        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 7, "sos", habit != null ? habit.id : "")
        );
        return views;
    }
}
