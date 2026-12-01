package com.day1again.app.widgets;

import android.appwidget.AppWidgetManager;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.RadioButton;
import android.widget.RadioGroup;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.day1again.app.R;

import java.util.ArrayList;
import java.util.List;

public class WidgetConfigureActivity extends AppCompatActivity {

    private int appWidgetId = AppWidgetManager.INVALID_APPWIDGET_ID;
    private final List<String> habitIds = new ArrayList<>();

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setResult(RESULT_CANCELED);
        setContentView(R.layout.activity_widget_configure);

        Intent intent = getIntent();
        if (intent != null && intent.getExtras() != null) {
            appWidgetId = intent.getExtras().getInt(
                    AppWidgetManager.EXTRA_APPWIDGET_ID,
                    AppWidgetManager.INVALID_APPWIDGET_ID
            );
        }

        if (appWidgetId == AppWidgetManager.INVALID_APPWIDGET_ID) {
            finish();
            return;
        }

        WidgetDataCalculator.Snapshot snap = WidgetDataCalculator.loadSnapshot(this);
        WidgetDataCalculator.WidgetStyleConfig existing = WidgetDataCalculator.loadWidgetConfig(this, appWidgetId);

        RadioGroup habitGroup = findViewById(R.id.config_habit_group);
        TextView noHabitsNote = findViewById(R.id.config_no_habits_note);
        RadioGroup themeGroup = findViewById(R.id.config_theme_group);
        RadioGroup accentGroup = findViewById(R.id.config_accent_group);
        RadioGroup bgGroup = findViewById(R.id.config_bg_group);
        Button saveBtn = findViewById(R.id.config_save_btn);

        if (snap.habits.isEmpty()) {
            habitGroup.setVisibility(View.GONE);
            noHabitsNote.setVisibility(View.VISIBLE);
        } else {
            habitGroup.setVisibility(View.VISIBLE);
            noHabitsNote.setVisibility(View.GONE);
            int checkedIdx = 0;
            for (int i = 0; i < snap.habits.size(); i++) {
                WidgetDataCalculator.HabitSummary h = snap.habits.get(i);
                habitIds.add(h.id);
                RadioButton rb = new RadioButton(this);
                rb.setId(View.generateViewId());
                rb.setText(h.name);
                rb.setTextColor(Color.parseColor("#F8FAFC"));
                rb.setPadding(8, 14, 8, 14);
                habitGroup.addView(rb);
                if (h.id.equals(existing.habitId) || (existing.habitId.isEmpty() && h.id.equals(snap.activeHabitId))) {
                    checkedIdx = i;
                }
            }
            if (habitGroup.getChildCount() > checkedIdx) {
                ((RadioButton) habitGroup.getChildAt(checkedIdx)).setChecked(true);
            }
        }

        // Preselect existing theme
        if ("dark".equals(existing.theme)) themeGroup.check(R.id.theme_dark);
        else if ("light".equals(existing.theme)) themeGroup.check(R.id.theme_light);
        else if ("amoled".equals(existing.theme)) themeGroup.check(R.id.theme_amoled);
        else themeGroup.check(R.id.theme_app);

        // Preselect existing accent
        if ("aurora".equals(existing.accent)) accentGroup.check(R.id.accent_aurora);
        else if ("midnight".equals(existing.accent)) accentGroup.check(R.id.accent_midnight);
        else if ("sunset".equals(existing.accent)) accentGroup.check(R.id.accent_sunset);
        else if ("emerald".equals(existing.accent)) accentGroup.check(R.id.accent_emerald);
        else if ("rosegold".equals(existing.accent)) accentGroup.check(R.id.accent_rosegold);
        else if ("neonpurple".equals(existing.accent)) accentGroup.check(R.id.accent_neonpurple);
        else accentGroup.check(R.id.accent_app);

        // Preselect existing background style
        if ("solid".equals(existing.bgStyle)) bgGroup.check(R.id.bg_solid);
        else if ("minimal".equals(existing.bgStyle)) bgGroup.check(R.id.bg_minimal);
        else bgGroup.check(R.id.bg_gradient);

        saveBtn.setOnClickListener(v -> {
            WidgetDataCalculator.WidgetStyleConfig cfg = new WidgetDataCalculator.WidgetStyleConfig();

            int checkedHabitViewId = habitGroup.getCheckedRadioButtonId();
            if (checkedHabitViewId != -1) {
                for (int i = 0; i < habitGroup.getChildCount(); i++) {
                    if (habitGroup.getChildAt(i).getId() == checkedHabitViewId && i < habitIds.size()) {
                        cfg.habitId = habitIds.get(i);
                        break;
                    }
                }
            }

            int themeId = themeGroup.getCheckedRadioButtonId();
            if (themeId == R.id.theme_dark) cfg.theme = "dark";
            else if (themeId == R.id.theme_light) cfg.theme = "light";
            else if (themeId == R.id.theme_amoled) cfg.theme = "amoled";
            else cfg.theme = "app";

            int accentId = accentGroup.getCheckedRadioButtonId();
            if (accentId == R.id.accent_aurora) cfg.accent = "aurora";
            else if (accentId == R.id.accent_midnight) cfg.accent = "midnight";
            else if (accentId == R.id.accent_sunset) cfg.accent = "sunset";
            else if (accentId == R.id.accent_emerald) cfg.accent = "emerald";
            else if (accentId == R.id.accent_rosegold) cfg.accent = "rosegold";
            else if (accentId == R.id.accent_neonpurple) cfg.accent = "neonpurple";
            else cfg.accent = "app";

            int bgId = bgGroup.getCheckedRadioButtonId();
            if (bgId == R.id.bg_solid) cfg.bgStyle = "solid";
            else if (bgId == R.id.bg_minimal) cfg.bgStyle = "minimal";
            else cfg.bgStyle = "gradient";

            WidgetDataCalculator.saveWidgetConfig(this, appWidgetId, cfg);
            WidgetUpdateHelper.updateSingleWidgetById(this, appWidgetId);
            WidgetUpdateHelper.ensurePeriodicRefreshIfNeeded(this);

            Intent resultValue = new Intent();
            resultValue.putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, appWidgetId);
            setResult(RESULT_OK, resultValue);
            finish();
        });
    }
}
