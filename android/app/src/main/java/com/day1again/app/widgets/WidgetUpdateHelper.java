package com.day1again.app.widgets;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;

import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;

import java.util.concurrent.TimeUnit;

public final class WidgetUpdateHelper {

    private static final Class<?>[] PROVIDER_CLASSES = new Class<?>[]{
            StreakWidgetProvider.class,
            MoneySavedWidgetProvider.class,
            TimeSavedWidgetProvider.class,
            NextTrophyWidgetProvider.class,
            DailyQuoteWidgetProvider.class,
            MotivationWidgetProvider.class,
            CravingSosWidgetProvider.class,
            MultiHabitWidgetProvider.class,
            WeeklyChartWidgetProvider.class
    };

    private WidgetUpdateHelper() {}

    public static void updateAllWidgets(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        for (Class<?> cls : PROVIDER_CLASSES) {
            try {
                ComponentName cn = new ComponentName(context, cls);
                int[] ids = mgr.getAppWidgetIds(cn);
                if (ids != null && ids.length > 0) {
                    BaseDay1WidgetProvider provider = (BaseDay1WidgetProvider) cls.getDeclaredConstructor().newInstance();
                    for (int id : ids) {
                        provider.renderSingleWidget(context, mgr, id);
                    }
                }
            } catch (Exception ignored) {
            }
        }
    }

    public static void updateSingleWidgetById(Context context, int appWidgetId) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        for (Class<?> cls : PROVIDER_CLASSES) {
            try {
                ComponentName cn = new ComponentName(context, cls);
                int[] ids = mgr.getAppWidgetIds(cn);
                if (ids != null) {
                    for (int id : ids) {
                        if (id == appWidgetId) {
                            BaseDay1WidgetProvider provider = (BaseDay1WidgetProvider) cls.getDeclaredConstructor().newInstance();
                            provider.renderSingleWidget(context, mgr, appWidgetId);
                            return;
                        }
                    }
                }
            } catch (Exception ignored) {
            }
        }
    }

    public static int getActiveWidgetCount(Context context) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(context);
        int total = 0;
        for (Class<?> cls : PROVIDER_CLASSES) {
            try {
                int[] ids = mgr.getAppWidgetIds(new ComponentName(context, cls));
                if (ids != null) total += ids.length;
            } catch (Exception ignored) {
            }
        }
        return total;
    }

    public static void ensurePeriodicRefreshIfNeeded(Context context) {
        try {
            WorkManager wm = WorkManager.getInstance(context.getApplicationContext());
            if (getActiveWidgetCount(context) > 0) {
                PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(
                        WidgetRefreshWorker.class,
                        15,
                        TimeUnit.MINUTES
                ).build();
                wm.enqueueUniquePeriodicWork(
                        WidgetRefreshWorker.UNIQUE_WORK_NAME,
                        ExistingPeriodicWorkPolicy.KEEP,
                        req
                );
            } else {
                wm.cancelUniqueWork(WidgetRefreshWorker.UNIQUE_WORK_NAME);
            }
        } catch (Exception ignored) {
        }
    }
}
