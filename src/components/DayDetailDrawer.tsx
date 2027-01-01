import { Check, CheckCircle2, RotateCcw, X } from 'lucide-react'
import { formatFriendlyDate, getTodayKey } from '../domain/calendar'
import type { ChallengeComment, Profile } from '../domain/types'
import { AvatarBadge } from './AvatarBadge'
import { CommentsFeed } from './CommentsFeed'

interface DayDetailDrawerProps {
  dateKey: string
  challengeTitle: string
  isSubscribed: boolean
  isCompletedByMe: boolean
  completerProfiles: Profile[]
  comments: ChallengeComment[]
  profilesById: Record<string, Profile>
  currentUserId: string
  onToggleMyCompletion: () => Promise<void>
  onAddComment: (body: string) => Promise<void>
  onDeleteComment: (commentId: string) => Promise<void>
  onClose: () => void
}

export function DayDetailDrawer({
  dateKey,
  challengeTitle,
  isSubscribed,
  isCompletedByMe,
  completerProfiles,
  comments,
  profilesById,
  currentUserId,
  onToggleMyCompletion,
  onAddComment,
  onDeleteComment,
  onClose,
}: DayDetailDrawerProps) {
  const isToday = dateKey === getTodayKey()

  const handleToggle = async () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(18)
    }
    await onToggleMyCompletion()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ${dateKey}`}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up max-h-[86vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl safe-bottom"
      >
        {/* Drag handle & header */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-extrabold text-slate-900">
              {formatFriendlyDate(dateKey)}
            </h3>
            <p className="text-xs text-slate-500">
              {challengeTitle} • {isToday ? 'Log today' : 'Past day editable'}
            </p>
          </div>
          <button
            type="button"
            id="btn-close-day-drawer"
            aria-label="Close day details"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Single daily toggle button */}
        {isSubscribed && (
          <div className="mt-4">
            <button
              type="button"
              id="btn-toggle-day-checkin"
              onClick={() => void handleToggle()}
              className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold transition active:scale-[0.98] ${
                isCompletedByMe
                  ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'bg-teal-600 text-white shadow-sm hover:bg-teal-700'
              }`}
            >
              {isCompletedByMe ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>Completed!</span>
                  <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    <RotateCcw className="h-3 w-3" /> Tap to undo
                  </span>
                </>
              ) : (
                <>
                  <Check className="h-5 w-5" />
                  <span>Mark {isToday ? 'Today' : 'This Day'} Completed</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Full attendee list (shows everyone even when calendar cell had +N) */}
        <div className="mt-5">
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
            Completed This Day ({completerProfiles.length})
          </h4>
          {completerProfiles.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 px-3.5 py-3 text-xs text-slate-500">
              Nobody has marked this day completed yet — be the first!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {completerProfiles.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1.5 pr-3 text-xs font-semibold text-slate-800"
                >
                  <AvatarBadge profile={p} size="xs" />
                  <span>
                    {p.id === currentUserId && p.display_name.trim().toLowerCase() !== 'you'
                      ? `${p.display_name} (You)`
                      : p.display_name}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Public comments for this day */}
        <div className="mt-5 border-t border-slate-100 pt-4">
          <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">
            Day Comments (Visible to Group)
          </h4>
          <CommentsFeed
            comments={comments}
            profilesById={profilesById}
            currentUserId={currentUserId}
            canPost={isSubscribed}
            dateFilter={dateKey}
            placeholder="Share a quick note about this day..."
            onSubmitComment={onAddComment}
            onDeleteComment={onDeleteComment}
          />
        </div>
      </div>
    </div>
  )
}
