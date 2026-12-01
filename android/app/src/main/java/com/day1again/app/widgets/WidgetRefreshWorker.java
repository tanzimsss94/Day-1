package com.day1again.app.widgets;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

public class WidgetRefreshWorker extends Worker {

    public static final String UNIQUE_WORK_NAME = "day1again_widget_periodic_refresh";

    public WidgetRefreshWorker(@NonNull Context context, @NonNull WorkerParameters workerParams) {
        super(context, workerParams);
    }

    @NonNull
    @Override
    public Result doWork() {
        WidgetUpdateHelper.updateAllWidgets(getApplicationContext());
        return Result.success();
    }
}
