package com.campusflow.focus

import java.util.Calendar
import java.util.TimeZone

fun main() {
  val utc = TimeZone.getTimeZone("UTC")
  TimeZone.setDefault(utc)
  fun at(y: Int, m: Int, d: Int, h: Int, min: Int = 0, zone: TimeZone = utc): Long = Calendar.getInstance(zone).apply {
    clear(); set(y, m - 1, d, h, min, 0)
  }.timeInMillis
  val t = at(2026, 5, 4, 19)
  val now = BlockRule("now", "Project", listOf("com.instagram.android"), true, "now", t, t + 60000, 0, emptyList(), 1, 120000, 1)
  fun active(rules: List<BlockRule>, time: Long, mono: Long = 60000, boot: Int = 1, skip: Set<String> = emptySet()) = BlockRules.active(rules, time, mono, boot, skip)
  check(active(listOf(now), t - 1).isEmpty())
  check(active(listOf(now), t).size == 1)
  check(active(listOf(now), t + 60000).isEmpty()) // half-open end, automatic unblock
  check(active(listOf(now), t + 1000, 120000).isEmpty()) // rolled back wall clock cannot extend duration
  check(active(listOf(now), t + 1000, 100, 2).size == 1) // reboot uses persisted wall end
  val later = now.copy(id = "later", end = t + 120000, elapsedEnd = 180000)
  check(active(listOf(now, later), t + 61000).map { it.rule.id } == listOf("later"))
  check(active(listOf(now), t + 1000, skip = setOf("now@$t")).isEmpty())
  val weekly = now.copy(id = "weekly", kind = "weekly", minute = 23 * 60 + 30, days = listOf(1), duration = 120)
  val overnight = at(2026, 5, 5, 0, 30)
  check(active(listOf(weekly), overnight).size == 1)
  check(active(listOf(weekly), at(2026, 5, 5, 1, 30)).isEmpty())
  check(BlockRules.windows(listOf(weekly), t).any { it.start == at(2026, 5, 11, 23, 30) })
  check(active(listOf(weekly.copy(enabled = false)), overnight).isEmpty())
  // Weekly rules never run out after 30 occurrences.
  check(active(listOf(weekly), at(2027, 5, 4, 0, 30)).isNotEmpty())
  val current = active(listOf(weekly), overnight).single()
  check(active(listOf(weekly), overnight, skip = setOf(current.key)).isEmpty())
  check(active(listOf(weekly), at(2026, 5, 12, 0, 30), skip = setOf(current.key)).size == 1)
  check(BlockRules.next(listOf(now), t, 60000, 1, emptySet()) == t + 60000)
  check(BlockRules.next(listOf(now), t + 60000, 120000, 1, emptySet()) == null)
  val ny = TimeZone.getTimeZone("America/New_York")
  val spring = weekly.copy(days = listOf(0), minute = 150, duration = 30)
  val springWindows = BlockRules.windows(listOf(spring), at(2026, 3, 8, 0, zone = ny), ny)
  val local = Calendar.getInstance(ny).apply { timeInMillis = springWindows.first { it.start >= at(2026, 3, 8, 0, zone = ny) }.start }
  check(local.get(Calendar.HOUR_OF_DAY) == 3) // nonexistent 02:30 advances to 03:30
  check(springWindows.all { it.end - it.start == 30 * 60000L })
  TimeZone.setDefault(ny)
  check(BlockRules.windows(listOf(weekly), at(2026, 5, 4, 0, zone = ny)).any { it.start == at(2026, 5, 4, 23, 30, ny) })
  println("PASS: native boundaries, overlap, manual clock rollback, reboot recovery, weekly/overnight recurrence, long-term scheduling, emergency skip, timezone and DST.")
}
