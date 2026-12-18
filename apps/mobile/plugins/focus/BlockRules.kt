package com.campusflow.focus

import java.util.Calendar
import java.util.TimeZone

// Android-independent boundary logic, covered by JVM tests.
data class BlockRule(val id: String, val name: String, val apps: List<String>, val enabled: Boolean,
  val kind: String, val start: Long, val end: Long, val minute: Int, val days: List<Int>, val duration: Int,
  val elapsedEnd: Long = 0, val boot: Int = -1)
data class BlockWindow(val rule: BlockRule, val start: Long, val end: Long) {
  val key: String get() = "${rule.id}@$start"
}
object BlockRules {
  fun windows(rules: List<BlockRule>, now: Long, zone: TimeZone = TimeZone.getDefault()): List<BlockWindow> = rules.filter { it.enabled }.flatMap { rule ->
    if (rule.kind != "weekly") listOf(BlockWindow(rule, rule.start, rule.end)) else (-1..8).mapNotNull { offset ->
      val day = Calendar.getInstance(zone).apply {
        timeInMillis = now; add(Calendar.DAY_OF_YEAR, offset)
        set(Calendar.HOUR_OF_DAY, 12); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
      }
      if (day.get(Calendar.DAY_OF_WEEK) - 1 !in rule.days) null else {
        day.set(Calendar.HOUR_OF_DAY, rule.minute / 60); day.set(Calendar.MINUTE, rule.minute % 60)
        BlockWindow(rule, day.timeInMillis, day.timeInMillis + rule.duration * 60000L)
      }
    }
  }
  fun active(rules: List<BlockRule>, now: Long, elapsed: Long, boot: Int, skipped: Set<String>): List<BlockWindow> =
    windows(rules, now).filter { now >= it.start && now < it.end && it.key !in skipped &&
      (it.rule.kind != "now" || it.rule.boot != boot || elapsed < it.rule.elapsedEnd) }
  fun next(rules: List<BlockRule>, now: Long, elapsed: Long, boot: Int, skipped: Set<String>): Long? =
    windows(rules, now).filter { it.key !in skipped }.flatMap {
      val end = if (it.rule.kind == "now" && it.rule.boot == boot)
        minOf(it.end, now + (it.rule.elapsedEnd - elapsed).coerceAtLeast(0)) else it.end
      listOf(it.start, end)
    }.filter { it > now }.minOrNull()
}
