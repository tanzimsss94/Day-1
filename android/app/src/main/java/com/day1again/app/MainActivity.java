package com.day1again.app;

import android.content.Intent;
import android.os.Bundle;

import com.day1again.app.widgets.WidgetUpdateHelper;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(Day1WidgetBridgePlugin.class);
        super.onCreate(savedInstanceState);
        Day1WidgetBridgePlugin.captureLaunchIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        Day1WidgetBridgePlugin.captureLaunchIntent(intent);
    }

    @Override
    public void onResume() {
        super.onResume();
        WidgetUpdateHelper.updateAllWidgets(getApplicationContext());
        WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(getApplicationContext());
    }
}
