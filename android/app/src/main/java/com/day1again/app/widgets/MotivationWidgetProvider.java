package com.day1again.app.widgets;

import android.content.Context;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class MotivationWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_motivation);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.secondary);
        views.setTextColor(R.id.widget_kicker, palette.secondary);
        views.setTextColor(R.id.widget_reason_body, palette.textPrimary);
        views.setTextColor(R.id.widget_footer, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "আমার মূল কারণ" : "MY ANCHOR REASON");

        String reason = snap.pinnedReason;
        if (reason == null || reason.trim().isEmpty()) {
            reason = isBn
                    ? "স্বাস্থ্যকর, শান্ত ও পরিষ্কার মনের প্রতিটি সকাল ফিরে পেতে।"
                    : "Pin your top personal reason inside Day 1 Again to keep it right here.";
        }
        views.setTextViewText(R.id.widget_reason_body, reason);
        views.setTextViewText(
                R.id.widget_footer,
                isBn ? "অনুপ্রেরণা খুলতে ট্যাপ করুন" : "Tap to open Motivation"
        );

        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 6, "rewards", habit != null ? habit.id : "")
        );
        return views;
    }
}
