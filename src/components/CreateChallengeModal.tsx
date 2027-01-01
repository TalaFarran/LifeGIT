import { Globe, Lock, Sparkles, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { getMonthBounds } from '../domain/calendar'
import type { ChallengeVisibility, CreateChallengeInput, LifeArea } from '../domain/types'

const TEMPLATES_BY_AREA: Record<string, Array<{ title: string; description: string }>> = {
  health: [
    { title: '30-Min Daily Walk', description: 'Walk, stretch, or move outside for 30 minutes.' },
    { title: 'No Fried Food', description: 'Skip fried food for the day and cook or eat fresh.' },
  ],
  growth: [
    { title: 'Read 20 Mins / Day', description: 'Read a book or career article for 20 minutes.' },
    { title: 'Learn 1 New Thing', description: 'Spend 15 minutes learning a skill or new topic.' },
  ],
  social: [
    { title: 'Call Family Weekly', description: 'Call or video chat family once a week — log the day you call!' },
    { title: 'Plan a Friend Hangout', description: 'Reach out or meet up with friends.' },
  ],
  chores: [
    { title: '15-Min Nightly Tidy', description: 'Reset kitchen, desk, or room for 15 minutes.' },
    { title: 'Zero Inbox / Bills', description: 'Clear life admin tasks before they pile up.' },
  ],
}

interface CreateChallengeModalProps {
  areas: LifeArea[]
  onSubmit: (input: CreateChallengeInput) => Promise<void>
  onClose: () => void
}

export function CreateChallengeModal({ areas, onSubmit, onClose }: CreateChallengeModalProps) {
  const now = new Date()
  const { start, end } = getMonthBounds(now.getFullYear(), now.getMonth())

  const [areaId, setAreaId] = useState(areas[0]?.id ?? '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [visibility, setVisibility] = useState<ChallengeVisibility>('PUBLIC')
  const [stakeNote, setStakeNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const selectedArea = areas.find((a) => a.id === areaId) ?? areas[0]
  const templates = selectedArea ? TEMPLATES_BY_AREA[selectedArea.slug] ?? [] : []

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 2) {
      setError('Please enter a challenge title (at least 2 characters).')
      return
    }
    setError(null)
    setSubmitting(true)
    try {
      await onSubmit({
        area_id: areaId || areas[0].id,
        title: title.trim(),
        description: description.trim(),
        visibility,
        stake_note: stakeNote.trim(),
        start_date: start,
        end_date: end,
      })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create challenge.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Create Challenge"
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Create Challenge
            </h2>
            <p className="text-xs text-slate-500">
              Works for daily habits or once-a-week goals — just mark days you complete.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close create challenge modal"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          {/* Life Area Picker */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Life Area
            </label>
            <div className="grid grid-cols-2 gap-2">
              {areas.map((area) => {
                const active = area.id === areaId
                return (
                  <button
                    key={area.id}
                    type="button"
                    id={`create-area-${area.slug}`}
                    onClick={() => setAreaId(area.id)}
                    style={
                      active
                        ? {
                            borderColor: area.color,
                            backgroundColor: `${area.color}16`,
                          }
                        : undefined
                    }
                    className={`flex items-center gap-2 rounded-2xl border p-2.5 text-left transition ${
                      active
                        ? 'shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="text-lg">{area.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900">{area.name}</div>
                      <div className="truncate text-[10px] text-slate-500">{area.subtitle}</div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Starter Templates */}
          {templates.length > 0 && (
            <div>
              <span className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                <Sparkles className="h-3 w-3 text-teal-600" /> Quick ideas
              </span>
              <div className="flex flex-wrap gap-1.5">
                {templates.map((t) => (
                  <button
                    key={t.title}
                    type="button"
                    onClick={() => {
                      setTitle(t.title)
                      setDescription(t.description)
                    }}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:border-teal-400 hover:bg-teal-50"
                  >
                    {t.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="input-challenge-title"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Challenge Name
            </label>
            <input
              id="input-challenge-title"
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Call Family Weekly or 100 Pushups"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="input-challenge-desc"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="input-challenge-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what counts as a completed day..."
              className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Public vs Private Toggle */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Visibility
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="btn-visibility-public"
                onClick={() => setVisibility('PUBLIC')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition ${
                  visibility === 'PUBLIC'
                    ? 'border-teal-600 bg-teal-50/70 text-teal-950'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <Globe className="h-4 w-4 text-teal-600" /> Public
                </span>
                <span className="text-[11px] leading-snug text-slate-500">
                  Listed in Discover so anyone can subscribe.
                </span>
              </button>

              <button
                type="button"
                id="btn-visibility-private"
                onClick={() => setVisibility('PRIVATE')}
                className={`flex flex-col items-start gap-1 rounded-2xl border p-3 text-left transition ${
                  visibility === 'PRIVATE'
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                  <Lock className="h-4 w-4" /> Private
                </span>
                <span
                  className={`text-[11px] leading-snug ${
                    visibility === 'PRIVATE' ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Hidden from Discover. Join via invite link/code only.
                </span>
              </button>
            </div>
          </div>

          {/* Optional Month-End Stake Note */}
          <div>
            <label
              htmlFor="input-challenge-stake"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Month-End Stake / Reward <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="input-challenge-stake"
              type="text"
              maxLength={100}
              value={stakeNote}
              onChange={(e) => setStakeNote(e.target.value)}
              placeholder="e.g., Winner picks next month's challenge 🏆"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            id="btn-submit-create-challenge"
            disabled={submitting}
            className="w-full rounded-2xl bg-teal-600 px-4 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700 disabled:opacity-50 active:scale-[0.98]"
          >
            {submitting ? 'Creating...' : 'Create Challenge'}
          </button>
        </form>
      </div>
    </div>
  )
}
