import type { CalendarCell, ChallengeCardItem, DiscoverSortBy } from './types'

export function toDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function getTodayKey(now: Date = new Date()): string {
  return toDateKey(now)
}

export function getMonthPrefix(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`
}

export function getMonthBounds(year: number, monthIndex: number): { start: string; end: string; daysInMonth: number } {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const prefix = getMonthPrefix(year, monthIndex)
  return {
    start: `${prefix}-01`,
    end: `${prefix}-${String(daysInMonth).padStart(2, '0')}`,
    daysInMonth,
  }
}

export function formatMonthTitle(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })
}

export function formatFriendlyDate(dateKey: string, todayKey: string = getTodayKey()): string {
  const date = parseDateKey(dateKey)
  const label = date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
  if (dateKey === todayKey) return `Today, ${label}`
  const yesterday = parseDateKey(todayKey)
  yesterday.setDate(yesterday.getDate() - 1)
  if (dateKey === toDateKey(yesterday)) return `Yesterday, ${label}`
  return label
}

export function buildMonthGrid(
  year: number,
  monthIndex: number,
  todayKey: string = getTodayKey(),
): CalendarCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1)
  const startDow = firstOfMonth.getDay() // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const totalSlots = Math.ceil((startDow + daysInMonth) / 7) * 7

  const cells: CalendarCell[] = []
  for (let i = 0; i < totalSlots; i++) {
    const dayOffset = i - startDow
    const cellDate = new Date(year, monthIndex, 1 + dayOffset)
    const dateKey = toDateKey(cellDate)
    const inCurrentMonth = cellDate.getMonth() === monthIndex
    const isFuture = dateKey > todayKey
    cells.push({
      dateKey,
      dayNumber: cellDate.getDate(),
      inCurrentMonth,
      isToday: dateKey === todayKey,
      isFuture,
      isEditable: !isFuture,
    })
  }
  return cells
}

/**
 * Smart default filter for communal calendars:
 * - Small groups (<= 4 subscribers): show everyone ('all' -> empty selection array).
 * - Larger public challenges (> 4 subscribers): default to Just Me to prevent clutter.
 */
export function getDefaultSelectedSubscriberIds(
  subscriberIds: string[],
  currentUserId: string | null,
): string[] {
  if (subscriberIds.length <= 4) return []
  if (currentUserId && subscriberIds.includes(currentUserId)) {
    return [currentUserId]
  }
  return []
}

/**
 * Anti-clutter icon slicing for each day cell:
 * - Filters completers to selectedUserIds (empty array = all subscribers).
 * - Always puts currentUserId first if they completed that day.
 * - Caps visible icons at `maxVisible` (default 3) and returns `overflowCount` for the `+N` pill.
 */
export function getDayVisibleCompleters(
  completerIds: string[],
  selectedUserIds: string[],
  currentUserId: string | null,
  maxVisible = 3,
): { visibleIds: string[]; overflowCount: number; allMatchingIds: string[] } {
  const uniqueCompleters = Array.from(new Set(completerIds))
  const selectedSet = selectedUserIds.length > 0 ? new Set(selectedUserIds) : null

  const filtered = selectedSet
    ? uniqueCompleters.filter((id) => selectedSet.has(id))
    : uniqueCompleters

  const prioritized =
    currentUserId && filtered.includes(currentUserId)
      ? [currentUserId, ...filtered.filter((id) => id !== currentUserId)]
      : filtered

  const visibleIds = prioritized.slice(0, maxVisible)
  const overflowCount = Math.max(0, prioritized.length - visibleIds.length)

  return {
    visibleIds,
    overflowCount,
    allMatchingIds: prioritized,
  }
}

/**
 * Calculates current streak (consecutive days ending today or yesterday)
 * and longest streak across a list of completed YYYY-MM-DD date keys.
 */
export function calculateStreaks(
  completedDateKeys: string[],
  referenceDateKey: string = getTodayKey(),
): { currentStreak: number; longestStreak: number } {
  const uniqueSorted = Array.from(new Set(completedDateKeys))
    .filter((k) => k <= referenceDateKey)
    .sort()

  if (uniqueSorted.length === 0) {
    return { currentStreak: 0, longestStreak: 0 }
  }

  let longestStreak = 1
  let running = 1
  for (let i = 1; i < uniqueSorted.length; i++) {
    const prev = parseDateKey(uniqueSorted[i - 1])
    prev.setDate(prev.getDate() + 1)
    if (toDateKey(prev) === uniqueSorted[i]) {
      running += 1
      if (running > longestStreak) longestStreak = running
    } else {
      running = 1
    }
  }

  const completedSet = new Set(uniqueSorted)
  const cursor = parseDateKey(referenceDateKey)
  if (!completedSet.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
  }

  let currentStreak = 0
  while (completedSet.has(toDateKey(cursor))) {
    currentStreak += 1
    cursor.setDate(cursor.getDate() - 1)
  }

  return { currentStreak, longestStreak }
}

/**
 * Discover tab list:
 * - Only PUBLIC challenges the user is NOT subscribed to yet.
 * - Optional Life Area filter ('all' or area slug).
 * - Sort by Newly Added, Life Area, or Most Subscribers.
 */
export function filterAndSortDiscoverChallenges(
  items: ChallengeCardItem[],
  areaFilterSlug: string,
  sortBy: DiscoverSortBy,
): ChallengeCardItem[] {
  const filtered = items.filter((item) => {
    if (item.isSubscribed) return false
    if (item.challenge.visibility !== 'PUBLIC') return false
    if (areaFilterSlug !== 'all' && item.area.slug !== areaFilterSlug) return false
    return true
  })

  return [...filtered].sort((a, b) => {
    if (sortBy === 'area') {
      const areaDiff = a.area.sort_order - b.area.sort_order
      if (areaDiff !== 0) return areaDiff
      return b.challenge.created_at.localeCompare(a.challenge.created_at)
    }
    if (sortBy === 'popular') {
      const popDiff = b.subscriberCount - a.subscriberCount
      if (popDiff !== 0) return popDiff
      return b.challenge.created_at.localeCompare(a.challenge.created_at)
    }
    // default: 'newest'
    return b.challenge.created_at.localeCompare(a.challenge.created_at)
  })
}

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = ''
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}
