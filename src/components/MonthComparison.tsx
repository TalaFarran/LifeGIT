import { Check, Crown, Flame, Share2, Trophy } from 'lucide-react'
import { useState } from 'react'
import { formatMonthTitle } from '../domain/calendar'
import { buildMonthSummaryText, computeMonthStandings } from '../domain/standings'
import type { Challenge, CheckIn, LifeArea, Profile } from '../domain/types'
import { AvatarBadge } from './AvatarBadge'

interface MonthComparisonProps {
  challenge: Challenge
  area: LifeArea
  subscribers: Profile[]
  checkIns: CheckIn[]
  year: number
  monthIndex: number
  currentUserId: string
}

export function MonthComparison({
  challenge,
  area,
  subscribers,
  checkIns,
  year,
  monthIndex,
  currentUserId,
}: MonthComparisonProps) {
  const [copied, setCopied] = useState(false)
  const monthTitle = formatMonthTitle(year, monthIndex)
  const standings = computeMonthStandings(subscribers, checkIns, year, monthIndex)

  const first = standings[0]
  const second = standings[1]
  const third = standings[2]
  const topDays = Math.max(1, first?.completedDays ?? 1)

  const handleShareSummary = async () => {
    const text = buildMonthSummaryText(challenge, area, standings, monthTitle)
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: `${challenge.title} — ${monthTitle}`, text })
        return
      } catch {
        // user canceled or share unavailable -> fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-4">
      {/* Optional custom stake note */}
      {challenge.stake_note && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
          <Trophy className="h-4 w-4 shrink-0 text-amber-600" />
          <p className="font-medium">
            <span className="font-bold">Month-End Stake:</span> {challenge.stake_note}
          </p>
        </div>
      )}

      {/* Top 3 Podium */}
      <div className="app-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900">
            {monthTitle} Podium
          </h3>
          <span className="text-xs font-medium text-slate-500">
            {subscribers.length} subscribers
          </span>
        </div>

        {standings.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No subscribers yet.</p>
        ) : (
          <div className="grid grid-cols-3 items-end gap-2 pt-3">
            {/* 2nd place */}
            <div className="flex flex-col items-center">
              {second ? (
                <>
                  <AvatarBadge profile={second.profile} size="md" ring />
                  <span className="mt-1.5 max-w-full truncate text-xs font-bold text-slate-800">
                    {second.profile.id === currentUserId ? 'You' : second.profile.display_name}
                  </span>
                  <div className="mt-2 flex h-20 w-full flex-col items-center justify-center rounded-t-2xl bg-slate-200/80 px-1 text-center">
                    <span className="text-sm font-extrabold text-slate-700">🥈</span>
                    <span className="text-sm font-extrabold text-slate-900">
                      {second.completedDays}d
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {second.completionPct}%
                    </span>
                  </div>
                </>
              ) : (
                <div className="h-20 w-full rounded-t-2xl bg-slate-100/60" />
              )}
            </div>

            {/* 1st place */}
            <div className="flex flex-col items-center">
              {first && (
                <>
                  <Crown className="mb-1 h-5 w-5 text-amber-500" />
                  <AvatarBadge profile={first.profile} size="lg" ring />
                  <span className="mt-1.5 max-w-full truncate text-xs font-extrabold text-slate-900">
                    {first.profile.id === currentUserId ? 'You' : first.profile.display_name}
                  </span>
                  <div className="mt-2 flex h-28 w-full flex-col items-center justify-center rounded-t-2xl bg-amber-200/80 px-1 text-center">
                    <span className="text-base font-extrabold">🥇</span>
                    <span className="text-base font-extrabold text-amber-950">
                      {first.completedDays}d
                    </span>
                    <span className="text-[11px] font-bold text-amber-900/80">
                      {first.completionPct}%
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* 3rd place */}
            <div className="flex flex-col items-center">
              {third ? (
                <>
                  <AvatarBadge profile={third.profile} size="md" ring />
                  <span className="mt-1.5 max-w-full truncate text-xs font-bold text-slate-800">
                    {third.profile.id === currentUserId ? 'You' : third.profile.display_name}
                  </span>
                  <div className="mt-2 flex h-16 w-full flex-col items-center justify-center rounded-t-2xl bg-orange-100/90 px-1 text-center">
                    <span className="text-sm font-extrabold">🥉</span>
                    <span className="text-sm font-extrabold text-orange-950">
                      {third.completedDays}d
                    </span>
                    <span className="text-[10px] font-semibold text-orange-900/70">
                      {third.completionPct}%
                    </span>
                  </div>
                </>
              ) : (
                <div className="h-16 w-full rounded-t-2xl bg-slate-100/60" />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Full Standings */}
      <div className="app-card p-4">
        <h3 className="font-display mb-3 text-sm font-bold text-slate-900">
          Full Standings — {monthTitle}
        </h3>
        <ul className="space-y-3">
          {standings.map((entry) => {
            const isMe = entry.profile.id === currentUserId
            const widthPct = Math.max(6, Math.round((entry.completedDays / topDays) * 100))
            return (
              <li
                key={entry.profile.id}
                className={`rounded-2xl p-2.5 ${isMe ? 'bg-teal-50/70 ring-1 ring-teal-200/80' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-extrabold text-slate-700">
                      {entry.rank}
                    </span>
                    <AvatarBadge profile={entry.profile} size="sm" />
                    <span className="truncate text-sm font-bold text-slate-900">
                      {isMe && entry.profile.display_name.trim().toLowerCase() !== 'you'
                        ? `${entry.profile.display_name} (You)`
                        : entry.profile.display_name}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-xs">
                    <span className="font-bold text-slate-900">
                      {entry.completedDays} {entry.completedDays === 1 ? 'day' : 'days'}
                    </span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-50 px-2 py-0.5 font-semibold text-orange-700">
                      <Flame className="h-3 w-3" />
                      {entry.longestStreak}d
                    </span>
                  </div>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all duration-300"
                    style={{ width: `${entry.completedDays === 0 ? 0 : widthPct}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Share Summary */}
      <button
        type="button"
        id="btn-share-month-summary"
        onClick={() => void handleShareSummary()}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 active:scale-[0.98]"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-400" />
            <span>Summary Copied to Clipboard!</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4" />
            <span>Share Month Summary</span>
          </>
        )}
      </button>
    </div>
  )
}
