package com.day1again.app.widgets;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Color;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

public final class WidgetDataCalculator {

    public static final String PREFS_NAME = "day1_widget_prefs";
    public static final String KEY_SNAPSHOT_JSON = "snapshot_json";
    public static final String KEY_WIDGET_CFG_PREFIX = "widget_cfg_";

    public static final long SECOND_MS = 1000L;
    public static final long MINUTE_MS = 60L * SECOND_MS;
    public static final long HOUR_MS = 60L * MINUTE_MS;
    public static final long DAY_MS = 24L * HOUR_MS;
    public static final long WEEK_MS = 7L * DAY_MS;

    private static final int[] MILESTONE_DAYS = {1, 3, 7, 14, 30, 60, 90, 180, 365};
    private static final String[] MILESTONE_TITLES_EN = {
        "First 24 Hours", "72-Hour Turning Point", "One Full Week",
        "Two-Week Rhythm", "30-Day Horizon", "60-Day Clarity",
        "90-Day Renewal", "Half-Year Anchor", "One Solar Year"
    };
    private static final String[] MILESTONE_TITLES_BN = {
        "প্রথম ২৪ ঘণ্টা", "৭২ ঘণ্টার বাঁক", "এক পূর্ণ সপ্তাহ",
        "দুই সপ্তাহের ছন্দ", "৩০ দিনের দিগন্ত", "৬০ দিনের স্বচ্ছতা",
        "৯০ দিনের নবজন্ম", "অর্ধ-বর্ষের নোঙর", "একটি পূর্ণ বছর"
    };

    private static final String[] FALLBACK_QUOTES_EN = {
        "Day 1 again is not going backward—it is choosing yourself one more time.",
        "Stumbling does not erase the distance your feet already carried you.",
        "You do not have to win the whole year today; just stay gentle through this hour.",
        "Every time you pause before reacting, you build a quieter tomorrow.",
        "Restarting proves you still care about the life you are building.",
        "Cravings speak loudly, but they rarely stay long when you refuse to argue with them.",
        "Be as patient with your own healing as you would be with a close friend."
    };

    private static final String[] FALLBACK_QUOTES_BN = {
        "আবার প্রথম দিন শুরু করা মানে পিছিয়ে যাওয়া নয়—নিজেকে আরও একবার বেছে নেওয়া।",
        "হোঁচট খেলে আপনার এতদিনের হাঁটা পথ কখনো মুছে যায় না।",
        "আজই পুরো বছর জিততে হবে না; কেবল এই ঘণ্টাটুকু নিজের প্রতি সদয় থাকুন।",
        "প্রতিক্রিয়ার আগে প্রতিটি মুহূর্তের বিরতি আপনার আগামীকালকে শান্ত করে তোলে।",
        "পুনরায় শুরু করাই প্রমাণ করে আপনি এখনো নিজের জীবনকে ভালোবাসেন।"
    };

    private WidgetDataCalculator() {}

    public static class HabitSummary {
        public String id;
        public String name;
        public String category;
        public String icon;
        public long quitStartMs;
        public double weeklySpending;
        public String currency;
        public double minutesSavedPerDay;
        public int goalDays;
        public int attemptNumber;
        public int storedBestStreakDays;
        public final List<long[]> pastIntervals = new ArrayList<>();
    }

    public static class Snapshot {
        public final List<HabitSummary> habits = new ArrayList<>();
        public String activeHabitId = "";
        public String pinnedReason = "";
        public String quoteText = "";
        public String theme = "dark";
        public String accent = "aurora";
        public String language = "en";
        public long updatedAtMs = 0L;
    }

    public static class WidgetStyleConfig {
        public String habitId = "";
        public String theme = "app"; // app, dark, light, amoled
        public String accent = "app"; // app, aurora, midnight, sunset, emerald, rosegold, neonpurple
        public String bgStyle = "gradient"; // gradient, solid, minimal
    }

    public static class PaletteColors {
        public int primary;
        public int secondary;
        public int bgStart;
        public int bgEnd;
        public int border;
        public int textPrimary;
        public int textSecondary;
        public int track;
        public boolean isLight;
    }

    public static class LiveHabitMetrics {
        public long elapsedMs;
        public int days;
        public int dayNumber;
        public int hours;
        public int minutes;
        public float dayProgress;
        public double moneySaved;
        public double timeSavedMinutes;
        public int bestStreakDays;
        public int nextTrophyDays;
        public String nextTrophyTitle;
        public int nextTrophyPercent;
        public String nextTrophyRemaining;
    }

    public static void saveSnapshotJson(Context context, String json) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_SNAPSHOT_JSON, json).commit();
    }

    public static void saveWidgetConfig(Context context, int appWidgetId, WidgetStyleConfig cfg) {
        try {
            JSONObject obj = new JSONObject();
            obj.put("habitId", cfg.habitId != null ? cfg.habitId : "");
            obj.put("theme", cfg.theme != null ? cfg.theme : "app");
            obj.put("accent", cfg.accent != null ? cfg.accent : "app");
            obj.put("bgStyle", cfg.bgStyle != null ? cfg.bgStyle : "gradient");
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            prefs.edit().putString(KEY_WIDGET_CFG_PREFIX + appWidgetId, obj.toString()).commit();
        } catch (Exception ignored) {
        }
    }

    public static WidgetStyleConfig loadWidgetConfig(Context context, int appWidgetId) {
        WidgetStyleConfig cfg = new WidgetStyleConfig();
        try {
            SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
            String raw = prefs.getString(KEY_WIDGET_CFG_PREFIX + appWidgetId, null);
            if (raw != null && !raw.isEmpty()) {
                JSONObject obj = new JSONObject(raw);
                cfg.habitId = obj.optString("habitId", "");
                cfg.theme = obj.optString("theme", "app");
                cfg.accent = obj.optString("accent", "app");
                cfg.bgStyle = obj.optString("bgStyle", "gradient");
            }
        } catch (Exception ignored) {
        }
        return cfg;
    }

    public static void deleteWidgetConfig(Context context, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().remove(KEY_WIDGET_CFG_PREFIX + appWidgetId).apply();
    }

    public static Snapshot loadSnapshot(Context context) {
        Snapshot snap = new Snapshot();
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String raw = prefs.getString(KEY_SNAPSHOT_JSON, null);
        if (raw == null || raw.isEmpty()) {
            return snap;
        }
        try {
            JSONObject root = new JSONObject(raw);
            snap.activeHabitId = root.optString("activeHabitId", "");
            snap.pinnedReason = root.optString("pinnedReason", "");
            snap.quoteText = root.optString("quoteText", "");
            snap.theme = root.optString("theme", "dark");
            snap.accent = root.optString("accent", "aurora");
            snap.language = root.optString("language", "en");
            snap.updatedAtMs = root.optLong("updatedAtMs", 0L);

            JSONArray arr = root.optJSONArray("habits");
            if (arr != null) {
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject hObj = arr.optJSONObject(i);
                    if (hObj == null) continue;
                    HabitSummary h = new HabitSummary();
                    h.id = hObj.optString("id", "");
                    h.name = hObj.optString("name", "Habit");
                    h.category = hObj.optString("category", "custom");
                    h.icon = hObj.optString("icon", "");
                    h.quitStartMs = hObj.optLong("quitStartMs", System.currentTimeMillis());
                    h.weeklySpending = hObj.optDouble("weeklySpending", 0.0);
                    h.currency = hObj.optString("currency", "$");
                    h.minutesSavedPerDay = hObj.optDouble("minutesSavedPerDay", 30.0);
                    h.goalDays = hObj.optInt("goalDays", 30);
                    h.attemptNumber = Math.max(1, hObj.optInt("attemptNumber", 1));
                    h.storedBestStreakDays = Math.max(0, hObj.optInt("bestStreakDays", 0));

                    JSONArray attArr = hObj.optJSONArray("attempts");
                    if (attArr != null) {
                        for (int j = 0; j < attArr.length(); j++) {
                            JSONObject aObj = attArr.optJSONObject(j);
                            if (aObj == null) continue;
                            long s = aObj.optLong("startMs", 0L);
                            long e = aObj.optLong("endMs", 0L);
                            if (e > s && s > 0L) {
                                h.pastIntervals.add(new long[]{s, e});
                            }
                        }
                    }
                    snap.habits.add(h);
                }
            }
        } catch (Exception ignored) {
        }
        return snap;
    }

    public static HabitSummary resolveHabit(Snapshot snap, WidgetStyleConfig cfg) {
        if (snap.habits.isEmpty()) return null;
        if (cfg.habitId != null && !cfg.habitId.isEmpty()) {
            for (HabitSummary h : snap.habits) {
                if (cfg.habitId.equals(h.id)) return h;
            }
        }
        if (snap.activeHabitId != null && !snap.activeHabitId.isEmpty()) {
            for (HabitSummary h : snap.habits) {
                if (snap.activeHabitId.equals(h.id)) return h;
            }
        }
        return snap.habits.get(0);
    }

    public static LiveHabitMetrics computeMetrics(HabitSummary h, long nowMs, String lang) {
        LiveHabitMetrics m = new LiveHabitMetrics();
        long elapsedMs = Math.max(0L, nowMs - h.quitStartMs);
        m.elapsedMs = elapsedMs;
        m.days = (int) (elapsedMs / DAY_MS);
        m.dayNumber = m.days + 1;
        long remAfterDays = elapsedMs % DAY_MS;
        m.hours = (int) (remAfterDays / HOUR_MS);
        long remAfterHours = remAfterDays % HOUR_MS;
        m.minutes = (int) (remAfterHours / MINUTE_MS);
        m.dayProgress = (float) remAfterDays / (float) DAY_MS;
        m.moneySaved = h.weeklySpending > 0 ? ((double) elapsedMs / (double) WEEK_MS) * h.weeklySpending : 0.0;
        m.timeSavedMinutes = ((double) elapsedMs / (double) DAY_MS) * Math.max(1.0, h.minutesSavedPerDay);
        m.bestStreakDays = Math.max(h.storedBestStreakDays, m.days);

        double totalDaysFloat = (double) elapsedMs / (double) DAY_MS;
        int nextIdx = -1;
        for (int i = 0; i < MILESTONE_DAYS.length; i++) {
            if (totalDaysFloat < MILESTONE_DAYS[i]) {
                nextIdx = i;
                break;
            }
        }
        boolean isBn = "bn".equals(lang);
        if (nextIdx >= 0) {
            int req = MILESTONE_DAYS[nextIdx];
            m.nextTrophyDays = req;
            m.nextTrophyTitle = isBn ? MILESTONE_TITLES_BN[nextIdx] : MILESTONE_TITLES_EN[nextIdx];
            m.nextTrophyPercent = (int) Math.min(100, Math.max(0, Math.round((totalDaysFloat / req) * 100.0)));
            long remainingMs = Math.max(0L, req * DAY_MS - elapsedMs);
            if (remainingMs < DAY_MS) {
                long remH = Math.max(1L, (long) Math.ceil((double) remainingMs / (double) HOUR_MS));
                m.nextTrophyRemaining = isBn ? (remH + " ঘণ্টা বাকি") : (remH + "h left");
            } else {
                long remD = Math.max(1L, (long) Math.ceil((double) remainingMs / (double) DAY_MS));
                m.nextTrophyRemaining = isBn ? (remD + " দিন বাকি") : (remD + "d left");
            }
        } else {
            m.nextTrophyDays = 365;
            m.nextTrophyTitle = isBn ? "সকল মাইলফলক অর্জিত" : "All Milestones Unlocked";
            m.nextTrophyPercent = 100;
            m.nextTrophyRemaining = isBn ? "অর্জিত" : "Completed";
        }
        return m;
    }

    public static float[] computeWeeklyCleanHours(HabitSummary h, long nowMs) {
        float[] result = new float[7];
        Calendar cal = Calendar.getInstance();
        cal.setTimeInMillis(nowMs);
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        long todayStartMs = cal.getTimeInMillis();

        List<long[]> intervals = new ArrayList<>(h.pastIntervals);
        intervals.add(new long[]{h.quitStartMs, nowMs});

        for (int i = 0; i < 7; i++) {
            int daysAgo = 6 - i;
            long dayStart = todayStartMs - daysAgo * DAY_MS;
            long dayEnd = dayStart + DAY_MS;
            long covered = 0L;
            for (long[] iv : intervals) {
                long s = Math.max(dayStart, iv[0]);
                long e = Math.min(dayEnd, iv[1]);
                if (e > s) covered += (e - s);
            }
            result[i] = Math.min(24f, (float) covered / (float) HOUR_MS);
        }
        return result;
    }

    public static String[] getWeeklyLabels(long nowMs) {
        String[] labels = new String[7];
        String[] shortDays = {"Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"};
        Calendar cal = Calendar.getInstance();
        cal.setTimeInMillis(nowMs);
        for (int i = 0; i < 7; i++) {
            int daysAgo = 6 - i;
            Calendar c = (Calendar) cal.clone();
            c.add(Calendar.DAY_OF_YEAR, -daysAgo);
            labels[i] = shortDays[c.get(Calendar.DAY_OF_WEEK) - 1];
        }
        return labels;
    }

    public static String formatMoney(double amount, String currency) {
        double safe = Math.max(0.0, amount);
        String sym = (currency == null || currency.isEmpty()) ? "$" : currency;
        if (safe >= 1000.0) {
            return String.format(Locale.US, "%s%,.0f", sym, safe);
        }
        return String.format(Locale.US, "%s%.2f", sym, safe);
    }

    public static String formatDurationCompact(double totalMinutes, String lang) {
        long rounded = Math.max(0L, (long) Math.floor(totalMinutes));
        long days = rounded / (24L * 60L);
        long hours = (rounded % (24L * 60L)) / 60L;
        long mins = rounded % 60L;
        boolean isBn = "bn".equals(lang);
        if (isBn) {
            if (days > 0) return days + " দিন " + hours + " ঘণ্টা";
            if (hours > 0) return hours + " ঘণ্টা " + mins + " মি.";
            return mins + " মিনিট";
        }
        if (days > 0) return days + "d " + hours + "h";
        if (hours > 0) return hours + "h " + mins + "m";
        return mins + "m";
    }

    public static String resolveDailyQuote(Snapshot snap, long nowMs) {
        if (snap.quoteText != null && !snap.quoteText.trim().isEmpty()) {
            // If snapshot updated today, keep exact synced quote; otherwise rotate cleanly
            Calendar c1 = Calendar.getInstance();
            c1.setTimeInMillis(nowMs);
            Calendar c2 = Calendar.getInstance();
            c2.setTimeInMillis(snap.updatedAtMs);
            if (c1.get(Calendar.DAY_OF_YEAR) == c2.get(Calendar.DAY_OF_YEAR)
                    && c1.get(Calendar.YEAR) == c2.get(Calendar.YEAR)) {
                return snap.quoteText;
            }
        }
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(nowMs);
        int dayIdx = c.get(Calendar.DAY_OF_YEAR);
        if ("bn".equals(snap.language)) {
            return FALLBACK_QUOTES_BN[dayIdx % FALLBACK_QUOTES_BN.length];
        }
        return FALLBACK_QUOTES_EN[dayIdx % FALLBACK_QUOTES_EN.length];
    }

    public static PaletteColors resolvePalette(Snapshot snap, WidgetStyleConfig cfg, Context context) {
        String effTheme = "app".equals(cfg.theme) ? snap.theme : cfg.theme;
        if (effTheme == null || effTheme.isEmpty()) {
            boolean sysDark = (context.getResources().getConfiguration().uiMode
                    & android.content.res.Configuration.UI_MODE_NIGHT_MASK)
                    == android.content.res.Configuration.UI_MODE_NIGHT_YES;
            effTheme = sysDark ? "dark" : "light";
        }
        String effAccent = "app".equals(cfg.accent) ? snap.accent : cfg.accent;
        if (effAccent == null || effAccent.isEmpty()) effAccent = "aurora";

        PaletteColors p = new PaletteColors();
        switch (effAccent) {
            case "midnight":
                p.primary = Color.parseColor("#3B82F6");
                p.secondary = Color.parseColor("#38BDF8");
                break;
            case "sunset":
                p.primary = Color.parseColor("#F97316");
                p.secondary = Color.parseColor("#FB7185");
                break;
            case "emerald":
                p.primary = Color.parseColor("#10B981");
                p.secondary = Color.parseColor("#34D399");
                break;
            case "rosegold":
                p.primary = Color.parseColor("#E11D48");
                p.secondary = Color.parseColor("#F472B6");
                break;
            case "neonpurple":
                p.primary = Color.parseColor("#8B5CF6");
                p.secondary = Color.parseColor("#C026D3");
                break;
            case "aurora":
            default:
                p.primary = Color.parseColor("#06B6D4");
                p.secondary = Color.parseColor("#6366F1");
                break;
        }

        if ("light".equals(effTheme)) {
            p.isLight = true;
            p.bgStart = Color.parseColor("#F8FAFC");
            p.bgEnd = Color.parseColor("#E2E8F0");
            p.border = Color.parseColor("#CBD5E1");
            p.textPrimary = Color.parseColor("#0F172A");
            p.textSecondary = Color.parseColor("#475569");
            p.track = Color.parseColor("#CBD5E1");
        } else if ("amoled".equals(effTheme)) {
            p.isLight = false;
            p.bgStart = Color.parseColor("#000000");
            p.bgEnd = Color.parseColor("#0B0F19");
            p.border = Color.parseColor("#1E293B");
            p.textPrimary = Color.parseColor("#F8FAFC");
            p.textSecondary = Color.parseColor("#94A3B8");
            p.track = Color.parseColor("#1E293B");
        } else {
            p.isLight = false;
            p.bgStart = Color.parseColor("#11182B");
            p.bgEnd = Color.parseColor("#1A233D");
            p.border = Color.parseColor("#2E3D5E");
            p.textPrimary = Color.parseColor("#F8FAFC");
            p.textSecondary = Color.parseColor("#94A3B8");
            p.track = Color.parseColor("#273452");
        }
        return p;
    }
}
