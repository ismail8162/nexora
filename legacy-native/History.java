package com.local.imagetopdf;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;

/** "My Files": PDFs this app created (stored on the phone only, newest first). */
final class History {
    static final class Entry {
        String uri, name;
        int pages;
        long size, time;
    }

    private static final int MAX = 50;
    private final SharedPreferences sp;

    History(Context c) {
        sp = c.getSharedPreferences("history", Context.MODE_PRIVATE);
    }

    ArrayList<Entry> all() {
        ArrayList<Entry> out = new ArrayList<>();
        try {
            JSONArray a = new JSONArray(sp.getString("items", "[]"));
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                Entry e = new Entry();
                e.uri = o.getString("uri");
                e.name = o.optString("name", "PDF");
                e.pages = o.optInt("pages");
                e.size = o.optLong("size");
                e.time = o.optLong("time");
                out.add(e);
            }
        } catch (Throwable ignored) {
        }
        return out;
    }

    private void save(ArrayList<Entry> list) {
        JSONArray a = new JSONArray();
        try {
            for (Entry e : list) {
                JSONObject o = new JSONObject();
                o.put("uri", e.uri);
                o.put("name", e.name);
                o.put("pages", e.pages);
                o.put("size", e.size);
                o.put("time", e.time);
                a.put(o);
            }
        } catch (Throwable ignored) {
        }
        sp.edit().putString("items", a.toString()).apply();
    }

    void add(Entry e) {
        ArrayList<Entry> list = all();
        for (int i = list.size() - 1; i >= 0; i--) if (list.get(i).uri.equals(e.uri)) list.remove(i);
        list.add(0, e);
        while (list.size() > MAX) list.remove(list.size() - 1);
        save(list);
    }

    void remove(String uri) {
        ArrayList<Entry> list = all();
        for (int i = list.size() - 1; i >= 0; i--) if (list.get(i).uri.equals(uri)) list.remove(i);
        save(list);
    }
}
