package expo.modules.directsms

import android.Manifest
import android.content.pm.PackageManager
import android.telephony.SmsManager
import android.os.Build
import androidx.core.content.ContextCompat
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException

class SmsException(message: String) : CodedException(message)

class DirectSmsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("DirectSms")

    // Check if SMS permission is granted
    AsyncFunction("hasPermission") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      val permission = ContextCompat.checkSelfPermission(context, Manifest.permission.SEND_SMS)
      permission == PackageManager.PERMISSION_GRANTED
    }

    // Check if device can send SMS
    AsyncFunction("isAvailable") {
      val context = appContext.reactContext ?: return@AsyncFunction false
      val packageManager = context.packageManager
      packageManager.hasSystemFeature(PackageManager.FEATURE_TELEPHONY)
    }

    // Send SMS directly without opening UI
    AsyncFunction("sendSms") { phoneNumber: String, message: String, promise: Promise ->
      val context = appContext.reactContext
      
      if (context == null) {
        promise.reject(SmsException("Context not available"))
        return@AsyncFunction
      }

      // Check permission
      val permission = ContextCompat.checkSelfPermission(context, Manifest.permission.SEND_SMS)
      if (permission != PackageManager.PERMISSION_GRANTED) {
        promise.reject(SmsException("SEND_SMS permission not granted"))
        return@AsyncFunction
      }

      try {
        val smsManager = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          context.getSystemService(SmsManager::class.java)
        } else {
          @Suppress("DEPRECATION")
          SmsManager.getDefault()
        }

        if (smsManager == null) {
          promise.reject(SmsException("SMS Manager not available"))
          return@AsyncFunction
        }

        // Split message if it's too long (SMS limit is 160 characters)
        val parts = smsManager.divideMessage(message)
        
        if (parts.size == 1) {
          smsManager.sendTextMessage(phoneNumber, null, message, null, null)
        } else {
          smsManager.sendMultipartTextMessage(phoneNumber, null, parts, null, null)
        }

        promise.resolve(mapOf(
          "success" to true,
          "message" to "SMS sent successfully"
        ))
      } catch (e: Exception) {
        promise.reject(SmsException("Failed to send SMS: ${e.message}"))
      }
    }
  }
}
