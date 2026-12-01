package com.day1again.app.widgets;

import android.content.Context;
import android.graphics.Bitmap;
import android.widget.RemoteViews;

import com.day1again.app.R;

public class NextTrophyWidgetProvider extends BaseDay1WidgetProvider {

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
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_next_trophy);
        views.setInt(R.id.widget_icon, "setColorFilter", palette.primary);
        views.setTextColor(R.id.widget_kicker, palette.primary);
        views.setTextColor(R.id.widget_percent, palette.textPrimary);
        views.setTextColor(R.id.widget_trophy_title, palette.textPrimary);
        views.setTextColor(R.id.widget_footer, palette.textSecondary);

        boolean isBn = "bn".equals(snap.language);
        views.setTextViewText(R.id.widget_kicker, isBn ? "পরবর্তী ট্রফি" : "NEXT TROPHY");

        if (habit == null) {
            views.setTextViewText(R.id.widget_percent, "0%");
            views.setTextViewText(R.id.widget_trophy_title, emptyTitle(snap));
            views.setImageViewBitmap(
                    R.id.widget_progress_bar_img,
                    WidgetBitmapRenderer.renderTrophyBar(400, 22, 0, palette)
            );
            views.setTextViewText(R.id.widget_footer, emptySub(snap));
            views.setOnClickPendingIntent(
                    R.id.widget_content,
                    createDeepLinkPendingIntent(context, appWidgetId, 4, "home", "")
            );
            return views;
        }

        WidgetDataCalculator.LiveHabitMetrics m = WidgetDataCalculator.computeMetrics(habit, nowMs, snap.language);
        views.setTextViewText(R.id.widget_percent, m.nextTrophyPercent + "%");
        views.setTextViewText(
                R.id.widget_trophy_title,
                m.nextTrophyTitle + " (" + m.nextTrophyDays + (isBn ? " দিন)" : "d)")
        );
        views.setImageViewBitmap(
                R.id.widget_progress_bar_img,
                WidgetBitmapRenderer.renderTrophyBar(460, 22, m.nextTrophyPercent, palette)
        );
        views.setTextViewText(R.id.widget_footer, habit.name + " · " + m.nextTrophyRemaining);
        views.setOnClickPendingIntent(
                R.id.widget_content,
                createDeepLinkPendingIntent(context, appWidgetId, 4, "stats", habit.id)
        );
        return views;
    }
}
