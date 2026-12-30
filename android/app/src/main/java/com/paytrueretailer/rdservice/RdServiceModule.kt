package com.paytrueretailer.rdservice

import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import com.facebook.react.bridge.ActivityEventListener
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableArray
import com.facebook.react.bridge.WritableMap

class RdServiceModule(
  private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext), ActivityEventListener {

  private var infoPromise: Promise? = null
  private var capturePromise: Promise? = null

  init {
    reactContext.addActivityEventListener(this)
  }

  override fun getName(): String = NAME

  @ReactMethod
  fun isAppInstalled(packageName: String, promise: Promise) {
    promise.resolve(isInstalled(packageName))
  }

  @ReactMethod
  fun findInstalledPackage(packageNamesCsv: String, promise: Promise) {
    val packages = packageNamesCsv.split(",").map { it.trim() }.filter { it.isNotEmpty() }
    for (pkg in packages) {
      if (isInstalled(pkg)) {
        promise.resolve(pkg)
        return
      }
    }

    // Fallback: discover any installed RD app that handles CAPTURE intent
    val discovered = discoverRdPackages()
    val preferred = packages.firstOrNull { candidate ->
      discovered.any { it.equals(candidate, ignoreCase = true) }
    }
    if (preferred != null) {
      promise.resolve(preferred)
      return
    }

    // Heuristic match by vendor keyword in discovered RD packages
    val keywords =
      when {
        packages.any { it.contains("mantra", true) } -> listOf("mantra")
        packages.any {
          it.contains("scl", true) ||
            it.contains("morpho", true) ||
            it.contains("idemia", true)
        } -> listOf("scl", "morpho", "idemia")
        else -> emptyList()
      }

    val match =
      discovered.firstOrNull { pkg ->
        keywords.any { key -> pkg.contains(key, ignoreCase = true) }
      }
    promise.resolve(match)
  }

  @ReactMethod
  fun listRdPackages(promise: Promise) {
    val array: WritableArray = Arguments.createArray()
    for (pkg in discoverRdPackages()) {
      array.pushString(pkg)
    }
    promise.resolve(array)
  }

  @ReactMethod
  fun deviceInfo(packageName: String, promise: Promise) {
    // RN 0.81+: use reactApplicationContext.currentActivity (module currentActivity removed)
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Activity not available")
      return
    }
    if (!isInstalled(packageName)) {
      promise.reject(
        "APP_NOT_INSTALLED",
        "RD Service app not installed: $packageName",
      )
      return
    }

    if (capturePromise != null) {
      promise.reject(
        "CAPTURE_IN_PROGRESS",
        "Fingerprint capture is already running",
      )
      return
    }

    infoPromise?.reject("CANCELLED", "Previous INFO request replaced")
    infoPromise = promise

    try {
      val intent = Intent(ACTION_INFO)
      intent.setPackage(packageName)
      @Suppress("DEPRECATION")
      activity.startActivityForResult(intent, REQUEST_INFO)
    } catch (error: Exception) {
      infoPromise = null
      promise.reject("INFO_FAILED", error.message ?: "Unable to open RD INFO", error)
    }
  }

  @ReactMethod
  fun captureFingerprint(packageName: String, pidOptions: String, promise: Promise) {
    // RN 0.81+: use reactApplicationContext.currentActivity (module currentActivity removed)
    val activity = reactContext.currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "Activity not available")
      return
    }
    if (!isInstalled(packageName)) {
      promise.reject(
        "APP_NOT_INSTALLED",
        "RD Service app not installed: $packageName",
      )
      return
    }

    if (capturePromise != null) {
      promise.reject(
        "CAPTURE_IN_PROGRESS",
        "Fingerprint capture is already running",
      )
      return
    }

    capturePromise = promise

    try {
      val intent = Intent(ACTION_CAPTURE)
      intent.setPackage(packageName)
      intent.putExtra("PID_OPTIONS", pidOptions)
      @Suppress("DEPRECATION")
      activity.startActivityForResult(intent, REQUEST_CAPTURE)
    } catch (error: Exception) {
      capturePromise = null
      promise.reject(
        "CAPTURE_FAILED",
        error.message ?: "Unable to open RD CAPTURE",
        error,
      )
    }
  }

  override fun onActivityResult(
    activity: Activity,
    requestCode: Int,
    resultCode: Int,
    data: Intent?,
  ) {
    when (requestCode) {
      REQUEST_INFO -> handleInfoResult(resultCode, data)
      REQUEST_CAPTURE -> handleCaptureResult(resultCode, data)
    }
  }

  override fun onNewIntent(intent: Intent) {
    // no-op
  }

  private fun handleInfoResult(resultCode: Int, data: Intent?) {
    val promise = infoPromise ?: return
    infoPromise = null

    if (resultCode != Activity.RESULT_OK || data == null) {
      promise.reject("INFO_CANCELLED", "Device info cancelled or failed")
      return
    }

    val map = Arguments.createMap()
    map.putInt("resultCode", resultCode)
    map.putString("dnc", data.getStringExtra("DNC"))
    map.putString("dnr", data.getStringExtra("DNR"))
    map.putString("rdServiceInfo", firstExtra(data, "RD_SERVICE_INFO", "RDSERVICEINFO", "DEVICE_INFO"))
    map.putString("raw", extrasAsString(data))
    map.putBoolean("ready", isDeviceReady(data))
    promise.resolve(map)
  }

  private fun handleCaptureResult(resultCode: Int, data: Intent?) {
    val promise = capturePromise ?: return
    capturePromise = null

    if (resultCode != Activity.RESULT_OK || data == null) {
      promise.reject(
        "CAPTURE_CANCELLED",
        "Fingerprint capture cancelled. Keep finger on scanner until light turns off.",
      )
      return
    }

    val pidData = firstExtra(data, "PID_DATA", "PIDDATA", "pidData")
    if (pidData.isNullOrBlank()) {
      promise.reject(
        "NO_PID_DATA",
        "No PID_DATA received from RD Service. Check device USB/OTG connection.",
      )
      return
    }

    val errCode = extractXmlAttr(pidData, "errCode")
    val errInfo = extractXmlAttr(pidData, "errInfo")
    val success = errCode.isNullOrBlank() || errCode == "0"

    val map: WritableMap = Arguments.createMap()
    map.putBoolean("success", success)
    map.putString("pidData", pidData)
    map.putString("errCode", errCode)
    map.putString("errInfo", errInfo)
    map.putString("raw", extrasAsString(data))
    promise.resolve(map)
  }

  private fun discoverRdPackages(): List<String> {
    val intent = Intent(ACTION_CAPTURE)
    val flags =
      if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
        PackageManager.MATCH_ALL
      } else {
        0
      }

    @Suppress("DEPRECATION")
    val resolved: List<ResolveInfo> =
      reactContext.packageManager.queryIntentActivities(intent, flags)

    return resolved
      .mapNotNull { it.activityInfo?.packageName }
      .distinct()
  }

  private fun isInstalled(packageName: String): Boolean {
    return try {
      if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
        reactContext.packageManager.getPackageInfo(
          packageName,
          PackageManager.PackageInfoFlags.of(0),
        )
      } else {
        @Suppress("DEPRECATION")
        reactContext.packageManager.getPackageInfo(packageName, 0)
      }
      true
    } catch (_: Exception) {
      false
    }
  }

  private fun isDeviceReady(data: Intent): Boolean {
    val info = firstExtra(data, "RD_SERVICE_INFO", "RDSERVICEINFO", "DEVICE_INFO").orEmpty()
    val dnc = data.getStringExtra("DNC").orEmpty()
    val dnr = data.getStringExtra("DNR").orEmpty()
    val normalized = "$info $dnc $dnr".lowercase()
    if (normalized.contains("notready") || normalized.contains("not ready")) {
      return false
    }
    return normalized.contains("ready") || info.isNotBlank() || dnc.isNotBlank() || dnr.isNotBlank()
  }

  private fun firstExtra(data: Intent, vararg keys: String): String? {
    for (key in keys) {
      val value = data.getStringExtra(key)
      if (!value.isNullOrBlank()) {
        return value
      }
    }
    return null
  }

  private fun extrasAsString(data: Intent): String {
    val extras = data.extras ?: return ""
    val builder = StringBuilder()
    for (key in extras.keySet()) {
      builder.append(key).append('=').append(extras.get(key)?.toString()).append(';')
    }
    return builder.toString()
  }

  private fun extractXmlAttr(xml: String, attr: String): String? {
    val regex = Regex("""$attr\s*=\s*"([^"]*)"""", RegexOption.IGNORE_CASE)
    return regex.find(xml)?.groupValues?.getOrNull(1)
  }

  companion object {
    const val NAME = "RdService"
    private const val ACTION_INFO = "in.gov.uidai.rdservice.fp.INFO"
    private const val ACTION_CAPTURE = "in.gov.uidai.rdservice.fp.CAPTURE"
    private const val REQUEST_INFO = 19101
    private const val REQUEST_CAPTURE = 19102
  }
}
