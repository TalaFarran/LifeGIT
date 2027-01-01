import { Check, ChevronLeft, ChevronRight, MessageCircle, Users } from 'lucide-react'
import {
  buildMonthGrid,
  formatMonthTitle,
  getDayVisibleCompleters,
  getTodayKey,
} from '../domain/calendar'
import type { ChallengeComment, CheckIn, Profile } from '../domain/types'
import { AvatarBadge } from './AvatarBadge'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface MonthlyCalendarProps {
  year: number
  monthIndex: number
  onChangeMonth: (delta: number) => void
  subscribers: Profile[]
  profilesById: Record<string, Profile>
  checkIns: CheckIn[]
  comments: ChallengeComment[]
  currentUserId: string
  selectedUserIds: string[] // empty array = All subscribers
  onChangeSelectedUserIds: (next: string[]) => void
  onSelectDay: (dateKey: string) => void
}

export function MonthlyCalendar({
  year,
  monthIndex,
  onChangeMonth,
  subscribers,
  profilesById,
  checkIns,
  comments,
  currentUserId,
  selectedUserIds,
  onChangeSelectedUserIds,
  onSelectDay,
}: MonthlyCalendarProps) {
  const todayKey = getTodayKey()
  const cells = buildMonthGrid(year, monthIndex, todayKey)
  const isShowingAll = selectedUserIds.length === 0

  // Map dateKey -> array of user_ids who completed that day
  const completersByDate = new Map<string, string[]>()
  for (const ci of checkIns) {
    if (ci.status !== 'COMPLETED') continue
    const list = completersByDate.get(ci.log_date) ?? []
    list.push(ci.user_id)
    completersByDate.set(ci.log_date, list)
  }

  // Map dateKey -> comment count
  const commentCountByDate = new Map<string, number>()
  for (const c of comments) {
    if (!c.log_date) continue
    commentCountByDate.set(c.log_date, (commentCountByDate.get(c.log_date) ?? 0) + 1)
  }

  // Put current user first in filter chips
  const sortedSubscribers = [...subscribers].sort((a, b) => {
    if (a.id === currentUserId) return -1
    if (b.id === currentUserId) return 1
    return a.display_name.localeCompare(b.display_name)
  })

  const toggleSubscriber = (userId: string) => {
    if (isShowingAll) {
      // Switching from All -> start a focused selection with this person
      onChangeSelectedUserIds([userId])
      return
    }
    if (selectedUserIds.includes(userId)) {
      const next = selectedUserIds.filter((id) => id !== userId)
      // If user unchecks everyone, return cleanly to All
      onChangeSelectedUserIds(next)
    } else {
      const next = [...selectedUserIds, userId]
      // If every subscriber is now selected, normalize to All ([])
      if (next.length >= subscribers.length) {
        onChangeSelectedUserIds([])
      } else {
        onChangeSelectedUserIds(next)
      }
    }
  }

  const selectionCaption = isShowingAll
    ? `Showing all ${subscribers.length} subscribers`
    : selectedUserIds.length === 1 && selectedUserIds[0] === currentUserId
      ? 'Showing only you — tap friends to compare'
      : `Comparing ${selectedUserIds.length} selected — tap to toggle`

  return (
    <div className="space-y-3">
      {/* Multi-select Subscriber Filter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-0.5 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {selectionCaption}
          </span>
          {subscribers.length > 4 && isShowingAll && (
            <button
              type="button"
              onClick={() => onChangeSelectedUserIds([currentUserId])}
              className="font-semibold text-teal-700 hover:underline"
            >
              Just Me
            </button>
          )}
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            id="filter-subscribers-all"
            onClick={() => onChangeSelectedUserIds([])}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              isShowingAll
                ? 'bg-slate-900 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <span>All ({subscribers.length})</span>
            {isShowingAll && <Check className="h-3.5 w-3.5" />}
          </button>

          {sortedSubscribers.map((sub) => {
            const isSelected = !isShowingAll && selectedUserIds.includes(sub.id)
            const isMe = sub.id === currentUserId
            return (
              <button
                key={sub.id}
                type="button"
                id={`filter-sub-${sub.id}`}
                onClick={() => toggleSubscriber(sub.id)}
                style={
                  isSelected
                    ? {
                        backgroundColor: sub.avatar_color,
                        borderColor: sub.avatar_color,
                      }
                    : undefined
                }
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-3 text-xs font-semibold transition active:scale-95 ${
                  isSelected
                    ? 'text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <AvatarBadge
                  profile={sub}
                  size="xs"
                  className={isSelected ? 'ring-1 ring-white/80' : ''}
                />
                <span>{isMe ? 'You' : sub.display_name}</span>
                {isSelected && <Check className="h-3.5 w-3.5" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Monthly Calendar Card */}
      <div className="app-card overflow-hidden p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <button
            type="button"
            id="btn-prev-month"
            aria-label="Previous month"
            onClick={() => onChangeMonth(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 active:scale-95"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="text-center">
            <h2 className="font-display text-base font-bold text-slate-900">
              {formatMonthTitle(year, monthIndex)}
            </h2>
            <p className="text-[11px] text-slate-500">
              Tap today or any past day to log or view details
            </p>
          </div>
          <button
            type="button"
            id="btn-next-month"
            aria-label="Next month"
            onClick={() => onChangeMonth(1)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 active:scale-95"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {/* Day-of-week Header */}
        <div className="mb-1.5 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Day Cells */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const rawCompleters = completersByDate.get(cell.dateKey) ?? []
            const { visibleIds, overflowCount } = getDayVisibleCompleters(
              rawCompleters,
              selectedUserIds,
              currentUserId,
              3,
            )
            const dayCommentCount = commentCountByDate.get(cell.dateKey) ?? 0
            const hasMine = rawCompleters.includes(currentUserId)

            return (
              <button
                key={cell.dateKey}
                type="button"
                id={`cal-day-${cell.dateKey}`}
                disabled={!cell.isEditable}
                onClick={() => cell.isEditable && onSelectDay(cell.dateKey)}
                className={`relative flex min-h-[60px] flex-col items-center justify-start rounded-xl border p-1 transition ${
                  !cell.inCurrentMonth
                    ? 'border-transparent bg-slate-50/40 text-slate-300'
                    : cell.isToday
                      ? 'border-teal-500 bg-teal-50/60 text-teal-950 shadow-xs'
                      : cell.isFuture
                        ? 'border-transparent bg-slate-50/50 text-slate-300'
                        : hasMine
                          ? 'border-emerald-200/80 bg-emerald-50/40 text-slate-800 hover:border-emerald-300'
                          : 'border-slate-100 bg-white text-slate-700 hover:border-slate-300'
                } ${cell.isEditable ? 'cursor-pointer active:scale-95' : 'cursor-not-allowed'}`}
              >
                <div className="flex w-full items-center justify-between px-0.5">
                  <span
                    className={`text-[11px] font-bold leading-none ${
                      cell.isToday ? 'text-teal-700' : ''
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  {dayCommentCount > 0 && cell.inCurrentMonth && (
                    <MessageCircle
                      className="h-2.5 w-2.5 text-slate-400"
                      aria-label={`${dayCommentCount} comments`}
                    />
                  )}
                </div>

                {/* Per-person completion mini icons (capped at 3 + +N) */}
                {visibleIds.length > 0 && (
                  <div className="mt-1 flex flex-wrap items-center justify-center gap-0.5">
                    {visibleIds.map((uid) => {
                      const prof = profilesById[uid]
                      if (!prof) return null
                      return (
                        <AvatarBadge
                          key={uid}
                          profile={prof}
                          size="xs"
                          ring
                          className="animate-pop-in"
                        />
                      )
                    })}
                    {overflowCount > 0 && (
                      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-800 px-1 text-[9px] font-bold text-white ring-1 ring-white">
                        +{overflowCount}
                      </span>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
