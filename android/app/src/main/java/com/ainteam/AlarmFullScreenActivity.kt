package com.ainteam

import android.app.KeyguardManager
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaPlayer
import android.os.Build
import android.os.Bundle
import android.view.WindowManager
import android.widget.Button
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity


class AlarmFullScreenActivity : AppCompatActivity() {

    private var mediaPlayer: MediaPlayer? = null
    private var audioManager: AudioManager? = null
    private var focusRequest: AudioFocusRequest? = null

    override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
        setShowWhenLocked(true)
        setTurnScreenOn(true)
        // Removed: requestDismissKeyguard — that call asks the system to
        // unlock the device (triggering the PIN/pattern prompt on secure
        // locks), which is the opposite of what we want. setShowWhenLocked
        // alone displays the Activity over the lock screen without
        // unlocking it, the same way incoming-call and alarm UIs work.
    } else {
        @Suppress("DEPRECATION")
        window.addFlags(
            WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
            WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
            // Removed FLAG_DISMISS_KEYGUARD for the same reason on older API levels
        )
    }

    setContentView(R.layout.activity_alarm_full_screen)

    findViewById<TextView>(R.id.reminderTitle).text = intent.getStringExtra("title") ?: "Reminder"
    findViewById<TextView>(R.id.reminderBody).text = intent.getStringExtra("body") ?: ""

    findViewById<Button>(R.id.dismissButton).setOnClickListener {
        stopSound(); finish()
    }
    findViewById<Button>(R.id.snoozeButton).setOnClickListener {
        stopSound()
        finish()
    }

    playSound()
}

    private fun playSound() {
        try {
            audioManager = getSystemService(AUDIO_SERVICE) as AudioManager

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
                val afd = resources.openRawResourceFd(R.raw.tone)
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

    private fun stopSound() {
        mediaPlayer?.let { if (it.isPlaying) it.stop(); it.release() }
        mediaPlayer = null
    }

    override fun onDestroy() {
        stopSound()
        super.onDestroy()
    }
}