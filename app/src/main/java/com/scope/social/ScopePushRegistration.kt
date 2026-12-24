package com.scope.social

import android.content.Context
import android.os.Build
import com.google.firebase.FirebaseApp
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

object ScopePushRegistration {
    fun register(context: Context) {
        val app = FirebaseApp.getApps(context).firstOrNull()
            ?: FirebaseApp.initializeApp(context)
            ?: return

        FirebaseMessaging.getInstance(app).token.addOnSuccessListener { token ->
            CoroutineScope(Dispatchers.IO).launch {
                runCatching {
                    ScopeRepository.savePushToken(
                        token,
                        "${Build.MANUFACTURER} ${Build.MODEL}"
                    )
                }
            }
        }
    }
}
