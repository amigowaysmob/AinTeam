package com.ainteam

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.KeyguardManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.app.NotificationCompat
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise


class ReminderModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName() = "ReminderNotifierNative"

    companion object {
        const val CHANNEL_ID = "full_screen_alarm_channel"
    }

    private fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            if (nm.getNotificationChannel(CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID, "Alarm Reminders", NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Full-screen alarm-style reminders"
                    enableVibration(true)
                    setBypassDnd(true)
                    lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
                }
                nm.createNotificationChannel(channel)
            }
        }
    }

    @ReactMethod
fun isDeviceLocked(promise: Promise) {
    val context = reactApplicationContext.applicationContext
    val km = context.getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    promise.resolve(km.isKeyguardLocked)
}

    // Android 14+: check whether FSI permission is actually usable
    @ReactMethod
    fun canUseFullScreenIntent(promise: Promise) {
        val context = reactApplicationContext.applicationContext
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val allowed = if (Build.VERSION.SDK_INT >= 34) nm.canUseFullScreenIntent() else true
        promise.resolve(allowed)
    }

    // Opens the "Manage full screen intents" settings page if permission was revoked
    @ReactMethod
    fun openFullScreenIntentSettings() {
        val context = reactApplicationContext.applicationContext
        if (Build.VERSION.SDK_INT >= 34) {
            val intent = Intent(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT).apply {
                data = Uri.parse("package:${context.packageName}")
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(intent)
        }
    }

    @ReactMethod
    fun showFullScreenReminder(title: String, body: String, soundName: String?) {
        val context = reactApplicationContext.applicationContext
        ensureChannel(context)

        val fullScreenIntent = Intent(context, AlarmFullScreenActivity::class.java).apply {
            addFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP
            )
            putExtra("title", title)
            putExtra("body", body)
            putExtra("sound", soundName)
        }

        val fullScreenPendingIntent = PendingIntent.getActivity(
            context, 0, fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setContentTitle(title)
            .setContentText(body)
            .setSmallIcon(context.applicationInfo.icon)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setFullScreenIntent(fullScreenPendingIntent, true)
            .setAutoCancel(true)
            .setOngoing(true)
            .build()

        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.notify(System.currentTimeMillis().toInt(), notification)
    }
    @ReactMethod
fun launchFullScreenReminder(title: String, body: String, soundName: String?) {
    val context = reactApplicationContext.applicationContext
    val intent = Intent(context, AlarmFullScreenActivity::class.java).apply {
        addFlags(
            Intent.FLAG_ACTIVITY_NEW_TASK or
            Intent.FLAG_ACTIVITY_CLEAR_TOP or
            Intent.FLAG_ACTIVITY_SINGLE_TOP
        )
        putExtra("title", title)
        putExtra("body", body)
        putExtra("sound", soundName)
    }
    context.startActivity(intent)
}
@ReactMethod
fun canDrawOverlays(promise: Promise) {
    val context = reactApplicationContext.applicationContext
    promise.resolve(Settings.canDrawOverlays(context))
}

@ReactMethod
fun requestOverlayPermission() {
    val context = reactApplicationContext.applicationContext
    val intent = Intent(
        Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
        Uri.parse("package:${context.packageName}")
    ).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
    context.startActivity(intent)
}

@ReactMethod
fun showOverlayReminder(title: String, body: String, soundName: String?) {
    OverlayReminderManager.show(reactApplicationContext.applicationContext, title, body, soundName)
}
}