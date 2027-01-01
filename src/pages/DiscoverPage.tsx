import { ArrowUpDown, Globe, Plus, Sparkles } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AreaPill } from '../components/AreaPill'
import { AvatarBadge } from '../components/AvatarBadge'
import { DemoBanner } from '../components/DemoBanner'
import { useAuth } from '../context/AuthContext'
import { filterAndSortDiscoverChallenges } from '../domain/calendar'
import type { ChallengeCardItem, DiscoverSortBy, LifeArea } from '../domain/types'
import {
  fetchChallengeCards,
  subscribeChallenge,
  subscribeToLiveChanges,
} from '../services/dataService'

export function DiscoverPage() {
  const { mode, user } = useAuth()
  const navigate = useNavigate()

  const [areas, setAreas] = useState<LifeArea[]>([])
  const [allCards, setAllCards] = useState<ChallengeCardItem[]>([])
  const [areaFilter, setAreaFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<DiscoverSortBy>('newest')
  const [loading, setLoading] = useState(true)
  const [joiningId, setJoiningId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ title: string; challengeId: string } | null>(null)

  const refresh = useCallback(async () => {
    if (!mode || !user) return
    try {
      const res = await fetchChallengeCards(mode, user.id)
      setAreas(res.areas)
      setAllCards(res.cards)
    } finally {
      setLoading(false)
    }
  }, [mode, user])

  useEffect(() => {
    void refresh()
    if (!mode) return
    return subscribeToLiveChanges(mode, null, () => {
      void refresh()
    })
  }, [mode, refresh])

  const discoverList = filterAndSortDiscoverChallenges(allCards, areaFilter, sortBy)

  const handleSubscribe = async (item: ChallengeCardItem) => {
    if (!mode || !user || joiningId) return
    setJoiningId(item.challenge.id)
    try {
      await subscribeChallenge(mode, user.id, item.challenge.id)
      await refresh()
      setToast({ title: item.challenge.title, challengeId: item.challenge.id })
    } finally {
      setJoiningId(null)
    }
  }

  return (
    <div className="min-h-screen pb-24">
      <DemoBanner onReset={() => void refresh()} />

      <div className="mx-auto max-w-md px-4 pt-5">
        <header className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
            Public Catalog
          </p>
          <h1 className="font-display text-xl font-extrabold text-slate-900">
            Discover Challenges
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Public challenges you haven&apos;t joined yet — subscribe to add them to My Challenges.
          </p>
        </header>

        {/* Life Area Filter Pills */}
        <div className="no-scrollbar mb-3 flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            id="discover-area-all"
            onClick={() => setAreaFilter('all')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              areaFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            All Areas
          </button>
          {areas.map((area) => {
            const active = areaFilter === area.slug
            return (
              <button
                key={area.id}
                type="button"
                id={`discover-area-${area.slug}`}
                onClick={() => setAreaFilter(area.slug)}
                style={
                  active
                    ? { backgroundColor: area.color, borderColor: area.color }
                    : undefined
                }
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span>{area.icon}</span>
                <span>{area.name}</span>
              </button>
            )
          })}
        </div>

        {/* Sort Bar */}
        <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-3 py-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <ArrowUpDown className="h-3.5 w-3.5" />
            Sort by
          </span>
          <div className="flex items-center gap-1">
            {(
              [
                { key: 'newest', label: 'Newly Added' },
                { key: 'area', label: 'Life Area' },
                { key: 'popular', label: 'Popular' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                id={`discover-sort-${opt.key}`}
                onClick={() => setSortBy(opt.key)}
                className={`rounded-xl px-2.5 py-1 text-xs font-bold transition ${
                  sortBy === opt.key
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subscribed Toast */}
        {toast && (
          <div className="animate-slide-up mb-4 flex items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
            <span className="font-semibold">
              Subscribed to <strong>{toast.title}</strong>!
            </span>
            <button
              type="button"
              onClick={() => navigate(`/challenge/${toast.challengeId}`)}
              className="shrink-0 rounded-full bg-emerald-700 px-3 py-1 font-bold text-white"
            >
              View →
            </button>
          </div>
        )}

        {/* Unsubscribed Public Challenge Cards */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="app-card h-32 animate-pulse bg-white/70 p-4" />
            ))}
          </div>
        ) : discoverList.length === 0 ? (
          <div className="app-card p-6 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-teal-600" />
            <h2 className="font-display mt-2 text-base font-bold text-slate-900">
              You&apos;re all caught up!
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {areaFilter === 'all'
                ? 'You are subscribed to every public challenge right now. Create a new public challenge from My Challenges!'
                : 'No unsubscribed public challenges in this Life Area right now.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {discoverList.map((item) => {
              const { challenge, area, subscribers, subscriberCount } = item
              const visibleAvatars = subscribers.slice(0, 3)

              return (
                <article
                  key={challenge.id}
                  id={`discover-card-${challenge.id}`}
                  className="app-card p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <AreaPill area={area} />
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                        <Globe className="h-3 w-3" /> Public
                      </span>
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">
                      {new Date(challenge.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <h2 className="font-display mt-2.5 text-base font-extrabold text-slate-900">
                    {challenge.title}
                  </h2>
                  {challenge.description && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {challenge.description}
                    </p>
                  )}
                  {challenge.stake_note && (
                    <p className="mt-1.5 text-xs font-medium text-amber-800">
                      🏆 {challenge.stake_note}
                    </p>
                  )}

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1.5">
                        {visibleAvatars.map((p) => (
                          <AvatarBadge key={p.id} profile={p} size="xs" ring />
                        ))}
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {subscriberCount} {subscriberCount === 1 ? 'subscriber' : 'subscribers'}
                      </span>
                    </div>

                    <button
                      type="button"
                      id={`btn-subscribe-${challenge.id}`}
                      disabled={joiningId === challenge.id}
                      onClick={() => void handleSubscribe(item)}
                      className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-teal-700 disabled:opacity-50 active:scale-95"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                      <span>{joiningId === challenge.id ? 'Joining...' : 'Subscribe'}</span>
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
