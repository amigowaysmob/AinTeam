package com.ainteam

import android.content.Context
import android.graphics.PixelFormat
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView

object OverlayReminderManager {
    private var overlayView: View? = null
    private var mediaPlayer: MediaPlayer? = null
    private var audioManager: AudioManager? = null
    private var focusRequest: AudioFocusRequest? = null

    fun show(context: Context, title: String, body: String, soundName: String?) {
        Handler(Looper.getMainLooper()).post {
            showInternal(context, title, body, soundName)
        }
    }

    private fun showInternal(context: Context, title: String, body: String, soundName: String?) {
        if (overlayView != null) return

        try {
            val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
            val inflater = LayoutInflater.from(context)
            val view = inflater.inflate(R.layout.activity_alarm_full_screen, null)

            view.findViewById<TextView>(R.id.reminderTitle).text = title
            view.findViewById<TextView>(R.id.reminderBody).text = body

            val type = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O)
                WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            else
                @Suppress("DEPRECATION") WindowManager.LayoutParams.TYPE_PHONE

            val params = WindowManager.LayoutParams(
                WindowManager.LayoutParams.MATCH_PARENT,
                WindowManager.LayoutParams.MATCH_PARENT,
                type,
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON,
                PixelFormat.TRANSLUCENT
            ).apply { gravity = Gravity.CENTER }

            view.findViewById<Button>(R.id.dismissButton).setOnClickListener { dismiss(context) }
            view.findViewById<Button>(R.id.snoozeButton).setOnClickListener { dismiss(context) }

            wm.addView(view, params)
            overlayView = view
            playSound(context)
        } catch (e: Exception) {
            android.util.Log.e("ReminderSound", "showInternal failed", e)
        }
    }

    private fun playSound(context: Context) {
        try {
            audioManager = context.getSystemService(Context.AUDIO_SERVICE) as AudioManager

            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
                    .setAudioAttributes(attrs)
                    .build()
                audioManager?.requestAudioFocus(focusRequest!!)
            }

            mediaPlayer = MediaPlayer().apply {
                setAudioAttributes(attrs)
                val afd = context.resources.openRawResourceFd(R.raw.tone)
                setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                afd.close()
                isLooping = true
                prepare()
                setVolume(1.0f, 1.0f)
                start()
            }
        } catch (e: Exception) {
            android.util.Log.e("ReminderSound", "playSound failed", e)
        }
    }

    fun dismiss(context: Context) {
        Handler(Looper.getMainLooper()).post {
            mediaPlayer?.let { if (it.isPlaying) it.stop(); it.release() }
            mediaPlayer = null
            overlayView?.let {
                val wm = context.getSystemService(Context.WINDOW_SERVICE) as WindowManager
                try { wm.removeView(it) } catch (e: Exception) { e.printStackTrace() }
            }
            overlayView = null
        }
    }
}