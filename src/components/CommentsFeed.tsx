import { MessageCircle, Send, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { formatFriendlyDate } from '../domain/calendar'
import type { ChallengeComment, Profile } from '../domain/types'
import { AvatarBadge } from './AvatarBadge'

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000))
  if (diffSec < 60) return 'just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 7) return `${diffDay}d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

interface CommentsFeedProps {
  comments: ChallengeComment[]
  profilesById: Record<string, Profile>
  currentUserId: string
  canPost: boolean
  dateFilter?: string | null
  placeholder?: string
  onSubmitComment: (body: string) => Promise<void>
  onDeleteComment: (commentId: string) => Promise<void>
}

export function CommentsFeed({
  comments,
  profilesById,
  currentUserId,
  canPost,
  dateFilter = null,
  placeholder = 'Add a comment...',
  onSubmitComment,
  onDeleteComment,
}: CommentsFeedProps) {
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const visibleComments = dateFilter
    ? comments.filter((c) => c.log_date === dateFilter)
    : comments

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!body.trim() || submitting) return
    setSubmitting(true)
    try {
      await onSubmitComment(body.trim())
      setBody('')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-3">
      {canPost && (
        <form onSubmit={(e) => void handleSubmit(e)} className="flex items-center gap-2">
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={500}
            placeholder={placeholder}
            id={dateFilter ? 'input-day-comment' : 'input-challenge-comment'}
            className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            id={dateFilter ? 'btn-send-day-comment' : 'btn-send-challenge-comment'}
            disabled={!body.trim() || submitting}
            aria-label="Post comment"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white transition hover:bg-teal-700 disabled:opacity-40 active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      )}

      {visibleComments.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 py-6 text-center text-xs text-slate-500">
          <MessageCircle className="mb-1.5 h-5 w-5 text-slate-300" />
          <p className="font-medium text-slate-600">No comments yet</p>
          <p className="mt-0.5 text-slate-400">
            Share an update or cheer everyone on — visible to all subscribers.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visibleComments.map((comment) => {
            const author = profilesById[comment.user_id] ?? {
              display_name: 'Member',
              avatar_emoji: '🙂',
              avatar_color: '#64748b',
            }
            const isOwn = comment.user_id === currentUserId
            const authorLabel =
              isOwn && author.display_name.trim().toLowerCase() !== 'you'
                ? `${author.display_name} (You)`
                : author.display_name
            return (
              <li
                key={comment.id}
                className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-white p-3"
              >
                <AvatarBadge profile={author} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="text-xs font-bold text-slate-900">{authorLabel}</span>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(comment.created_at)}
                    </span>
                    {!dateFilter && comment.log_date && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {formatFriendlyDate(comment.log_date)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 break-words text-sm leading-relaxed text-slate-700">
                    {comment.body}
                  </p>
                </div>
                {isOwn && (
                  <button
                    type="button"
                    aria-label="Delete comment"
                    onClick={() => void onDeleteComment(comment.id)}
                    className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
