import { calculateStreaks, getMonthBounds, getMonthPrefix, getTodayKey, parseDateKey } from './calendar'
import type { Challenge, CheckIn, LifeArea, Profile, StandingEntry } from './types'

export function computeMonthStandings(
  subscribers: Profile[],
  checkIns: CheckIn[],
  year: number,
  monthIndex: number,
  todayKey: string = getTodayKey(),
): StandingEntry[] {
  const prefix = getMonthPrefix(year, monthIndex)
  const { start, end, daysInMonth } = getMonthBounds(year, monthIndex)

  let elapsedDays = daysInMonth
  if (todayKey < start) {
    elapsedDays = 0
  } else if (todayKey <= end) {
    elapsedDays = parseDateKey(todayKey).getDate()
  }

  const refDate = todayKey < end ? todayKey : end

  const raw = subscribers.map((profile) => {
    const userMonthDates = Array.from(
      new Set(
        checkIns
          .filter(
            (c) =>
              c.user_id === profile.id &&
              c.status === 'COMPLETED' &&
              c.log_date.startsWith(prefix),
          )
          .map((c) => c.log_date),
      ),
    )

    const completedDays = userMonthDates.length
    const completionPct =
      elapsedDays > 0 ? Math.min(100, Math.round((completedDays / elapsedDays) * 100)) : 0
    const { currentStreak, longestStreak } = calculateStreaks(userMonthDates, refDate)

    return {
      profile,
      rank: 1,
      completedDays,
      elapsedDays,
      completionPct,
      longestStreak,
      currentStreak,
    }
  })

  raw.sort((a, b) => {
    if (b.completedDays !== a.completedDays) return b.completedDays - a.completedDays
    if (b.longestStreak !== a.longestStreak) return b.longestStreak - a.longestStreak
    return a.profile.display_name.localeCompare(b.profile.display_name)
  })

  // Assign tie-aware rankings
  return raw.map((entry, idx) => {
    if (idx === 0) return { ...entry, rank: 1 }
    const prev = raw[idx - 1]
    const isTie =
      prev.completedDays === entry.completedDays && prev.longestStreak === entry.longestStreak
    return {
      ...entry,
      rank: isTie ? raw[idx - 1].rank : idx + 1,
    }
  })
}

export function buildMonthSummaryText(
  challenge: Challenge,
  area: LifeArea,
  standings: StandingEntry[],
  monthTitle: string,
): string {
  const medals = ['🥇', '🥈', '🥉']
  const lines = [
    `${area.icon} ${challenge.title} — ${monthTitle} Standings`,
    challenge.stake_note ? `Stake: ${challenge.stake_note}` : null,
    '',
    ...standings.map((s, i) => {
      const medal = medals[i] ?? `${s.rank}.`
      return `${medal} ${s.profile.display_name}: ${s.completedDays} days (${s.completionPct}%) • ${s.longestStreak}d best streak`
    }),
    '',
    'Tracked on Life Git (Get It Together)',
  ].filter((line): line is string => line !== null)

  return lines.join('\n')
}
