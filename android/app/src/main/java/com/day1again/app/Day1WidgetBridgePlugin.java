package com.day1again.app;

import android.content.Intent;
import android.net.Uri;

import com.day1again.app.widgets.BaseDay1WidgetProvider;
import com.day1again.app.widgets.WidgetDataCalculator;
import com.day1again.app.widgets.WidgetUpdateHelper;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "Day1WidgetBridge")
public class Day1WidgetBridgePlugin extends Plugin {

    private static Day1WidgetBridgePlugin activeInstance;
    private static String pendingScreen = null;
    private static String pendingHabitId = null;

    @Override
    public void load() {
        super.load();
        activeInstance = this;
    }

    public static void captureLaunchIntent(Intent intent) {
        if (intent == null) return;
        String screen = intent.getStringExtra(BaseDay1WidgetProvider.EXTRA_SCREEN);
        String habitId = intent.getStringExtra(BaseDay1WidgetProvider.EXTRA_HABIT_ID);

        Uri data = intent.getData();
        if (data != null && "day1again".equals(data.getScheme())) {
            String qsScreen = data.getQueryParameter("screen");
            String qsHabit = data.getQueryParameter("habitId");
            if (qsScreen != null && !qsScreen.isEmpty()) screen = qsScreen;
            if (qsHabit != null && !qsHabit.isEmpty()) habitId = qsHabit;
        }

        if (screen == null || screen.isEmpty()) return;

        pendingScreen = screen;
        pendingHabitId = habitId != null ? habitId : "";

        if (activeInstance != null) {
            JSObject payload = new JSObject();
            payload.put("screen", pendingScreen);
            payload.put("habitId", pendingHabitId);
            activeInstance.notifyListeners("widgetDeepLink", payload, true);
        }
    }

    @PluginMethod
    public void syncWidgetData(PluginCall call) {
        String snapshotJson = call.getString("snapshotJson");
        if (snapshotJson == null || snapshotJson.isEmpty()) {
            JSObject obj = call.getObject("snapshot");
            if (obj != null) {
                snapshotJson = obj.toString();
            }
        }
        if (snapshotJson == null || snapshotJson.isEmpty()) {
            call.reject("Missing snapshotJson");
            return;
        }

        WidgetDataCalculator.saveSnapshotJson(getContext(), snapshotJson);
        WidgetUpdateHelper.updateAllWidgets(getContext());
        WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(getContext());

        JSObject res = new JSObject();
        res.put("updated", true);
        res.put("activeWidgets", WidgetUpdateHelper.getActiveWidgetCount(getContext()));
        call.resolve(res);
    }

    @PluginMethod
    public void getLaunchAction(PluginCall call) {
        JSObject res = new JSObject();
        if (pendingScreen != null) {
            res.put("screen", pendingScreen);
            res.put("habitId", pendingHabitId != null ? pendingHabitId : "");
            pendingScreen = null;
            pendingHabitId = null;
        }
        call.resolve(res);
    }
}
