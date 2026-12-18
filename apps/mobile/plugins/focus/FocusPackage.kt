package com.campusflow.focus

import android.accessibilityservice.AccessibilityService
import android.app.AlarmManager
import android.app.KeyguardManager
import android.app.PendingIntent
import android.content.*
import android.graphics.Color
import android.graphics.Typeface
import android.net.Uri
import android.os.*
import android.provider.Settings
import android.view.Gravity
import android.view.WindowManager
import android.view.accessibility.AccessibilityEvent
import android.view.inputmethod.InputMethodManager
import android.widget.*
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ViewManager
import org.json.JSONArray
import java.util.TimeZone

private fun prefs(c: Context) = c.getSharedPreferences("citians_focus_private", Context.MODE_PRIVATE)
private fun boot(c: Context) = Settings.Global.getInt(c.contentResolver, Settings.Global.BOOT_COUNT, 0)
private fun exact(c: Context) = Build.VERSION.SDK_INT < 31 || (c.getSystemService(Context.ALARM_SERVICE) as AlarmManager).canScheduleExactAlarms()
private fun skipped(c: Context) = prefs(c).getStringSet("skipped", emptySet()) ?: emptySet()
private fun jsonRules(c: Context) = JSONArray(prefs(c).getString("blockRulesV2", "[]"))
private fun readRules(c: Context): List<BlockRule> = try {
  val data = jsonRules(c)
  (0 until data.length()).map { index ->
    val r = data.getJSONObject(index)
    val apps = r.getJSONArray("apps")
    val days = r.optJSONArray("days") ?: JSONArray()
    BlockRule(r.getString("id"), r.getString("name"), (0 until apps.length()).map { apps.getString(it) },
      r.getBoolean("enabled"), r.getString("kind"), r.optLong("start"), r.optLong("end"), r.optInt("minute"),
      (0 until days.length()).map { days.getInt(it) }, r.getInt("duration"), r.optLong("elapsedEnd"), r.optInt("boot", -1))
  }
} catch (_: Exception) { emptyList() }
private fun active(c: Context) = BlockRules.active(readRules(c), System.currentTimeMillis(), SystemClock.elapsedRealtime(), boot(c), skipped(c))
private fun nextBoundary(c: Context) = BlockRules.next(readRules(c), System.currentTimeMillis(), SystemClock.elapsedRealtime(), boot(c), skipped(c))
private fun writeError(c: Context, message: String?) { prefs(c).edit().putString("serviceError", message).apply() }
private fun schedule(c: Context) {
  val alarm = c.getSystemService(Context.ALARM_SERVICE) as AlarmManager
  val pending = PendingIntent.getBroadcast(c, 7319, Intent(c, FocusBoundary::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  alarm.cancel(pending)
  val next = nextBoundary(c) ?: return
  try {
    if (exact(c)) alarm.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pending)
    else alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pending)
  } catch (_: SecurityException) { alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pending) }
}
private fun resync(c: Context) {
  schedule(c)
  Handler(Looper.getMainLooper()).post { FocusService.current?.refresh() }
}
private fun stopCurrent(c: Context) {
  val existing = skipped(c).toMutableSet()
  existing.addAll(active(c).map { it.key })
  val currentKeys = BlockRules.windows(readRules(c), System.currentTimeMillis()).filter { it.end > System.currentTimeMillis() }.map { it.key }.toSet()
  check(prefs(c).edit().putStringSet("skipped", existing.intersect(currentKeys)).commit()) { "Could not release blocks. Turn off Accessibility for Citians." }
  FocusService.current?.clearOverlay(); resync(c)
}
class FocusBoundary : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent?) {
    try { TimeZone.setDefault(null); resync(context) }
    catch (_: Exception) { writeError(context, "Could not refresh blocking. Open Citians to check setup."); FocusService.current?.clearOverlay() }
  }
}
class FocusPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext) = listOf(FocusModule(context))
  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
class FocusModule(private val context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = "CitiansFocus"
  private fun task(p: Promise, work: () -> Any?) { try { p.resolve(work()) } catch (e: Exception) { p.reject("FOCUS_ERROR", e.message ?: "Could not update app blocking.", e) } }
  @ReactMethod fun clock(p: Promise) = task(p) { Arguments.createMap().apply {
    putDouble("wall", System.currentTimeMillis().toDouble()); putDouble("mono", SystemClock.elapsedRealtime().toDouble()); putString("boot", boot(context).toString())
  } }
  private fun snapshot(): WritableMap {
    val windows = active(context)
    val enabled = (Settings.Secure.getString(context.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: "")
      .split(':').any { ComponentName.unflattenFromString(it) == ComponentName(context, FocusService::class.java) }
    return Arguments.createMap().apply {
      putBoolean("enabled", enabled); putBoolean("connected", FocusService.current != null)
      putBoolean("exactAlarms", exact(context)); putInt("androidSdk", Build.VERSION.SDK_INT)
      putBoolean("batteryOptimized", !(context.getSystemService(Context.POWER_SERVICE) as PowerManager).isIgnoringBatteryOptimizations(context.packageName))
      putString("manufacturer", Build.MANUFACTURER); putString("rules", jsonRules(context).toString())
      putArray("activeIds", Arguments.fromList(windows.map { it.rule.id }.distinct()))
      putDouble("activeUntil", (windows.maxOfOrNull { it.end } ?: 0).toDouble())
      putDouble("nextBoundary", (nextBoundary(context) ?: 0).toDouble())
      putString("error", prefs(context).getString("serviceError", null))
    }
  }
  @ReactMethod fun status(p: Promise) = task(p) { snapshot() }
  @ReactMethod fun activateOwner(uid: String, p: Promise) = task(p) {
    require(uid.isNotBlank()) { "Sign in before setting up your blocker." }
    if (prefs(context).getString("owner", null) != uid) {
      check(prefs(context).edit().clear().putString("owner", uid).commit()) { "Could not save Focus settings." }
      context.getSharedPreferences("focus_blocker", Context.MODE_PRIVATE).edit().clear().apply()
    }
    resync(context); snapshot()
  }
  @ReactMethod fun saveRules(uid: String, raw: String, p: Promise) = task(p) {
    check(prefs(context).getString("owner", null) == uid) { "Your account changed. Reopen Focus Blocker." }
    require(raw.length <= 200000) { "Too many schedules." }
    val input = JSONArray(raw)
    require(input.length() <= 40) { "Keep at most 40 block schedules." }
    val old = jsonRules(context)
    val oldById = (0 until old.length()).associate { old.getJSONObject(it).getString("id") to old.getJSONObject(it) }
    val ids = mutableSetOf<String>()
    val now = System.currentTimeMillis()
    for (i in 0 until input.length()) {
      val r = input.getJSONObject(i)
      val id = r.getString("id")
      require(id.length in 1..100 && ids.add(id)) { "Invalid schedule identity." }
      require(r.getString("name").length in 1..80) { "Give your block a short name." }
      val kind = r.getString("kind")
      require(kind in setOf("now", "once", "weekly")) { "Choose a valid schedule type." }
      require(r.getInt("duration") in 1..1440) { "Choose 1-1440 minutes." }
      val apps = r.getJSONArray("apps")
      require(apps.length() in 1..100) { "Select 1-100 distracting apps." }
      for (j in 0 until apps.length()) require(apps.getString(j).matches(Regex("[A-Za-z0-9_]+(\\.[A-Za-z0-9_]+)+"))) { "Invalid app selection." }
      val previous = oldById[id]
      val enabling = r.getBoolean("enabled") && (previous == null || !previous.getBoolean("enabled"))
      if (enabling) {
        for (j in 0 until apps.length()) require(eligible(context, apps.getString(j))) { "An app was removed or is essential. Refresh your app selection." }
      }
      if (kind == "weekly") {
        require(r.getInt("minute") in 0..1439) { "Choose a valid start time." }
        val days = r.getJSONArray("days")
        require(days.length() in 1..7 && (0 until days.length()).all { days.getInt(it) in 0..6 }) { "Choose at least one weekday." }
      } else require(r.getLong("end") > r.getLong("start") && r.getLong("end") - r.getLong("start") <= 86400000L) { "Choose a block of up to 24 hours." }
      if (enabling) {
        check(FocusService.current != null) { "Enable Citians Focus Blocker in Android Accessibility first." }
        if (kind != "now") check(exact(context)) { "Allow Alarms & reminders before saving a scheduled block." }
        if (kind != "weekly") require(r.getLong("end") > now && (kind == "now" || r.getLong("start") > now)) { "Choose a future start time." }
        if (kind == "now") {
          r.put("start", now).put("end", now + r.getInt("duration") * 60000L)
          r.put("elapsedEnd", SystemClock.elapsedRealtime() + r.getInt("duration") * 60000L).put("boot", boot(context))
        }
      }
    }
    check(prefs(context).edit().putString("blockRulesV2", input.toString()).remove("serviceError").commit()) { "Could not save. Your previous schedules were kept." }
    resync(context); snapshot()
  }
  @ReactMethod fun stopCurrent(p: Promise) = task(p) { stopCurrent(context); snapshot() }
  @ReactMethod fun releaseAll(p: Promise) = task(p) {
    check(prefs(context).edit().clear().commit()) { "Could not clear rules. Turn off Citians in Accessibility settings." }
    resync(context); snapshot()
  }
  @ReactMethod fun openSettings(kind: String, p: Promise) = task(p) {
    val intent = when (kind) {
      "accessibility" -> Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
      "alarms" -> if (Build.VERSION.SDK_INT >= 31) Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:${context.packageName}")) else Intent(Settings.ACTION_SETTINGS)
      "battery" -> Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
      else -> Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:${context.packageName}"))
    }
    try { context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    catch (_: Exception) { context.startActivity(Intent(Settings.ACTION_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    null
  }
  @ReactMethod fun launchApp(pkg: String, p: Promise) = task(p) {
    val intent = context.packageManager.getLaunchIntentForPackage(pkg) ?: error("This app is no longer installed.")
    context.startActivity(intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); null
  }
  @ReactMethod fun apps(p: Promise) = task(p) {
    val pm = context.packageManager
    val result = Arguments.createArray()
    pm.queryIntentActivities(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)
      .distinctBy { it.activityInfo.packageName }.filter { eligible(context, it.activityInfo.packageName) }
      .sortedBy { it.loadLabel(pm).toString().lowercase() }.forEach {
        result.pushMap(Arguments.createMap().apply {
          putString("id", it.activityInfo.packageName); putString("name", it.loadLabel(pm).toString())
          val bitmap = android.graphics.Bitmap.createBitmap(72, 72, android.graphics.Bitmap.Config.ARGB_8888)
          val drawable = it.loadIcon(pm); drawable.setBounds(0, 0, 72, 72); drawable.draw(android.graphics.Canvas(bitmap))
          val bytes = java.io.ByteArrayOutputStream(); bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG, 100, bytes)
          putString("icon", android.util.Base64.encodeToString(bytes.toByteArray(), android.util.Base64.NO_WRAP)); bitmap.recycle()
        })
      }
    result
  }
}
private fun eligible(context: Context, pkg: String): Boolean {
  if (pkg == context.packageName || pkg.startsWith("com.android.") || pkg.contains("permissioncontroller") || pkg.contains("packageinstaller")) return false
  if (pkg in setOf("com.google.android.dialer", "com.google.android.contacts", "com.google.android.apps.safetyhub", "com.google.android.apps.authenticator2", "com.authy.authy", "com.azure.authenticator", "com.onepassword.android", "com.lastpass.lpandroid", "com.x8bit.bitwarden")) return false
  val pm = context.packageManager
  val dialer = (context.getSystemService(Context.TELECOM_SERVICE) as? android.telecom.TelecomManager)?.defaultDialerPackage
  if (pkg == dialer) return false
  val home = pm.resolveActivity(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0)?.activityInfo?.packageName
  if (pkg == home) return false
  val keyboards = (context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager)
    .enabledInputMethodList.map { it.packageName }.toSet()
  val accessibility = Settings.Secure.getString(context.contentResolver, Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES) ?: ""
  if (pkg in keyboards || accessibility.contains("$pkg/")) return false
  return try { pm.getLaunchIntentForPackage(pkg) != null } catch (_: Exception) { false }
}
class FocusService : AccessibilityService() {
  companion object { @Volatile var current: FocusService? = null }
  private val handler = Handler(Looper.getMainLooper())
  private var overlay: ScrollView? = null
  private var signature: String? = null
  private var lastPackage: String? = null
  private val boundary = Runnable { refresh() }
  private val screenOff = object : BroadcastReceiver() {
    override fun onReceive(c: Context?, i: Intent?) { lastPackage = null; clearOverlay() }
  }
  override fun onServiceConnected() {
    current = this
    if (Build.VERSION.SDK_INT >= 33) registerReceiver(screenOff, IntentFilter(Intent.ACTION_SCREEN_OFF), Context.RECEIVER_NOT_EXPORTED)
    else registerReceiver(screenOff, IntentFilter(Intent.ACTION_SCREEN_OFF))
    writeError(this, null); refresh()
  }
  override fun onInterrupt() { clearOverlay() }
  override fun onUnbind(intent: Intent?): Boolean { current = null; handler.removeCallbacksAndMessages(null); clearOverlay(); return super.onUnbind(intent) }
  override fun onDestroy() { current = null; handler.removeCallbacksAndMessages(null); clearOverlay(); try { unregisterReceiver(screenOff) } catch (_: Exception) {}; super.onDestroy() }
  fun clearOverlay() {
    overlay?.let { try { (getSystemService(WINDOW_SERVICE) as WindowManager).removeView(it) } catch (_: Exception) {} }
    overlay = null; signature = null
  }
  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    if (event?.eventType != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return
    val pkg = event.packageName?.toString() ?: return
    if (pkg == packageName && overlay != null) return
    if (event.className?.toString()?.contains("InputMethod") == true) return
    lastPackage = pkg; showFor(pkg)
  }
  fun refresh() {
    handler.removeCallbacks(boundary)
    try {
      serviceInfo = serviceInfo.apply { eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED }
      lastPackage?.let { showFor(it) }
      val next = nextBoundary(this)
      if (next != null) handler.postDelayed(boundary, (next - System.currentTimeMillis()).coerceAtLeast(1))
      schedule(this)
    } catch (_: Exception) { writeError(this, "Blocking needs attention. Open Citians Focus Blocker."); clearOverlay() }
  }
  private fun showFor(pkg: String) {
    try {
      val rules = active(this).filter { pkg in it.rule.apps }
      val locked = (getSystemService(KEYGUARD_SERVICE) as KeyguardManager).isKeyguardLocked
      val interactive = (getSystemService(POWER_SERVICE) as PowerManager).isInteractive
      if (rules.isEmpty() || locked || !interactive || !eligible(this, pkg)) { clearOverlay(); return }
      val key = pkg + rules.joinToString { it.key + it.end }
      if (overlay != null && signature == key) return
      clearOverlay()
      val until = rules.maxOf { it.end }
      val density = resources.displayMetrics.density
      fun dp(value: Int) = (value * density).toInt()
      val box = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL; gravity = Gravity.CENTER; setPadding(dp(28), dp(48), dp(28), dp(36)); setBackgroundColor(Color.rgb(10, 16, 13))
        minimumHeight = resources.displayMetrics.heightPixels - dp(50)
      }
      fun text(copy: String, size: Float, color: Int = Color.WHITE, bold: Boolean = false) {
        box.addView(TextView(this).apply { text = copy; textSize = size; setTextColor(color); gravity = Gravity.CENTER; setPadding(0, dp(12), 0, dp(12)); if (bold) setTypeface(typeface, Typeface.BOLD) })
      }
      text("CITIANS  /  FOCUS", 13f, Color.rgb(165, 224, 130), true)
      box.addView(ImageView(this).apply { setImageDrawable(packageManager.getApplicationIcon(pkg)); contentDescription = "Blocked app" }, LinearLayout.LayoutParams(dp(80), dp(80)).apply { gravity = Gravity.CENTER; topMargin = dp(32) })
      val label = packageManager.getApplicationLabel(packageManager.getApplicationInfo(pkg, 0))
      text("$label is taking a break.", 30f, bold = true)
      text("You made room for\n${rules.joinToString(" · ") { it.rule.name }}", 17f, Color.rgb(192, 204, 194))
      text("Available again at " + android.text.format.DateFormat.format("EEE, h:mm a", until), 17f, Color.rgb(165, 224, 130), true)
      text("One small choice. A little more space for you.", 15f, Color.rgb(192, 204, 194))
      fun button(label: String, action: () -> Unit) { box.addView(Button(this).apply { text = label; isAllCaps = false; minHeight = dp(54); setOnClickListener { action() } }, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(12) }) }
      button("Stay focused · go home") { lastPackage = null; clearOverlay(); performGlobalAction(GLOBAL_ACTION_HOME) }
      button("Open Citians") { packageManager.getLaunchIntentForPackage(packageName)?.let { startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)); lastPackage = null; clearOverlay() } }
      button("Need access? Review emergency release") { button("Confirm · release current blocks") { stopCurrent(this); lastPackage = null; clearOverlay() } }
      val scroll = ScrollView(this).apply { setBackgroundColor(Color.rgb(10, 16, 13)); isFillViewport = true; addView(box) }
      val params = WindowManager.LayoutParams(WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.MATCH_PARENT, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY, WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN, android.graphics.PixelFormat.TRANSLUCENT)
      params.setTitle("Citians Focus Blocker")
      (getSystemService(WINDOW_SERVICE) as WindowManager).addView(scroll, params)
      overlay = scroll; signature = key
    } catch (_: Exception) { writeError(this, "Could not display the block screen. Re-enable Accessibility and try again."); clearOverlay() }
  }
}
