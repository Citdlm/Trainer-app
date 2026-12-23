package com.citi.entrenolucia

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import java.time.LocalDate

class CalorieWidget : AppWidgetProvider() {
    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
        ids.forEach { manager.updateAppWidget(it, views(context)) }
    }

    companion object {
        fun refresh(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            manager.getAppWidgetIds(ComponentName(context, CalorieWidget::class.java))
                .forEach { manager.updateAppWidget(it, views(context)) }
        }

        private fun views(context: Context): RemoteViews {
            val p = context.getSharedPreferences("widget", Context.MODE_PRIVATE)
            val today = p.getString("day", "") == LocalDate.now().toString()
            val v = RemoteViews(context.packageName, R.layout.widget_cal)
            v.setTextViewText(R.id.w_kcal, if (today) p.getString("kcal", "0 kcal") else "0 kcal")
            v.setTextViewText(R.id.w_goal, p.getString("goal", "Abre Trainer"))
            v.setTextViewText(R.id.w_real, if (today) p.getString("real", "") else "Real  sin registros")
            v.setTextViewText(R.id.w_rec, p.getString("rec", ""))
            val open = Intent(context, MainActivity::class.java)
            v.setOnClickPendingIntent(R.id.w_root, PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE))
            return v
        }
    }
}
