package com.sevasagam.phonenumberhint

import android.app.Activity
import android.content.Intent
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.android.gms.auth.api.identity.GetPhoneNumberHintIntentRequest
import com.google.android.gms.auth.api.identity.Identity

class PhoneNumberHintModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  companion object {
    private const val PHONE_NUMBER_HINT_REQUEST_CODE = 11041
  }

  private var pendingPromise: Promise? = null
  private val activityEventListener = object : BaseActivityEventListener() {
    override fun onActivityResult(
      activity: Activity,
      requestCode: Int,
      resultCode: Int,
      data: Intent?,
    ) {
      if (requestCode != PHONE_NUMBER_HINT_REQUEST_CODE) {
        return
      }

      if (resultCode != Activity.RESULT_OK || data == null) {
        rejectPendingPromise("CANCELED", "Phone number hint was canceled.")
        return
      }

      resolvePhoneNumber(activity, data)
    }

    override fun onNewIntent(intent: Intent) {
      val activity = getActiveActivity() ?: return
      val promise = pendingPromise ?: return

      try {
        val phoneNumber = Identity.getSignInClient(activity).getPhoneNumberFromIntent(intent)
        pendingPromise = null
        promise.resolve(phoneNumber)
      } catch (_: Exception) {
        // Some devices still deliver the result through onActivityResult.
      }
    }
  }

  init {
    reactContext.addActivityEventListener(activityEventListener)
  }

  override fun getName(): String = "PhoneNumberHint"

  private fun getActiveActivity(): Activity? =
    reactApplicationContext.currentActivity ?: reactContext.currentActivity

  private fun rejectPendingPromise(code: String, message: String, error: Exception? = null) {
    val promise = pendingPromise ?: return
    pendingPromise = null

    if (error != null) {
      promise.reject(code, message, error)
    } else {
      promise.reject(code, message)
    }
  }

  private fun resolvePhoneNumber(activity: Activity, data: Intent) {
    val promise = pendingPromise ?: return

    try {
      val phoneNumber = Identity.getSignInClient(activity).getPhoneNumberFromIntent(data)
      pendingPromise = null
      promise.resolve(phoneNumber)
    } catch (error: Exception) {
      rejectPendingPromise(
        "PARSE_FAILED",
        "Unable to read the selected phone number.",
        error,
      )
    }
  }

  @ReactMethod
  fun requestPhoneNumberHint(promise: Promise) {
    val activity = getActiveActivity()

    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Phone number hint requires an active screen.")
      return
    }

    if (pendingPromise != null) {
      promise.reject("IN_PROGRESS", "Phone number hint request is already running.")
      return
    }

    val request = GetPhoneNumberHintIntentRequest.builder().build()

    Identity.getSignInClient(activity)
      .getPhoneNumberHintIntent(request)
      .addOnSuccessListener { pendingIntent ->
        pendingPromise = promise

        try {
          activity.startIntentSenderForResult(
            pendingIntent.intentSender,
            PHONE_NUMBER_HINT_REQUEST_CODE,
            null,
            0,
            0,
            0,
          )
        } catch (error: Exception) {
          pendingPromise = null
          promise.reject(
            "LAUNCH_FAILED",
            "Unable to open the phone number hint picker.",
            error,
          )
        }
      }
      .addOnFailureListener { error ->
        promise.reject(
          "REQUEST_FAILED",
          "Unable to load phone number hints on this device.",
          error,
        )
      }
      .addOnCanceledListener {
        rejectPendingPromise("CANCELED", "Phone number hint was canceled.")
      }
  }
}
