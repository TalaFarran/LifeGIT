import { Check, CheckCircle2, Compass, Globe, KeyRound, Lock, Plus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AreaPill } from '../components/AreaPill'
import { AvatarBadge } from '../components/AvatarBadge'
import { CreateChallengeModal } from '../components/CreateChallengeModal'
import { DemoBanner } from '../components/DemoBanner'
import { InstallBanner } from '../components/InstallBanner'
import { JoinCodeModal } from '../components/JoinCodeModal'
import { APP_CONFIG } from '../config/app'
import { useAuth } from '../context/AuthContext'
import { getTodayKey } from '../domain/calendar'
import type { ChallengeCardItem, CreateChallengeInput, LifeArea } from '../domain/types'
import {
  createChallenge,
  fetchChallengeCards,
  joinChallengeByCode,
  subscribeToLiveChanges,
  toggleDailyCheckIn,
} from '../services/dataService'

export function MyChallengesPage() {
  const { mode, user } = useAuth()
  const navigate = useNavigate()

  const [areas, setAreas] = useState<LifeArea[]>([])
  const [cards, setCards] = useState<ChallengeCardItem[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [showJoin, setShowJoin] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!mode || !user) return
    try {
      const res = await fetchChallengeCards(mode, user.id)
      setAreas(res.areas)
      setCards(res.cards.filter((c) => c.isSubscribed))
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

  const handleQuickCheckIn = async (challengeId: string) => {
    if (!mode || !user || busyId) return
    setBusyId(challengeId)
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(15)
    }
    try {
      await toggleDailyCheckIn(mode, user.id, challengeId, getTodayKey())
      await refresh()
    } finally {
      setBusyId(null)
    }
  }

  const handleCreate = async (input: CreateChallengeInput) => {
    if (!mode || !user) return
    const created = await createChallenge(mode, user.id, input)
    await refresh()
    navigate(`/challenge/${created.id}`)
  }

  const handleJoin = async (code: string) => {
    if (!mode) return
    const challengeId = await joinChallengeByCode(mode, code)
    await refresh()
    navigate(`/challenge/${challengeId}`)
  }

  return (
    <div className="min-h-screen pb-24">
      <DemoBanner onReset={() => void refresh()} />

      <div className="mx-auto max-w-md px-4 pt-5">
        {/* Header */}
        <header className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <img
              src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
              alt={APP_CONFIG.name}
              className="h-9 w-9 rounded-xl shadow-xs"
            />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                {APP_CONFIG.name}
              </p>
              <h1 className="font-display text-xl font-extrabold leading-tight text-slate-900">
                My Challenges
              </h1>
            </div>
          </div>

          {user && (
            <button
              type="button"
              onClick={() => navigate('/profile')}
              aria-label="Open profile"
              className="rounded-full transition active:scale-95"
            >
              <AvatarBadge profile={user} size="md" ring />
            </button>
          )}
        </header>

        {/* Primary Action Buttons */}
        <div className="mb-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            id="btn-open-create-challenge"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-teal-600 px-3.5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-teal-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>New Challenge</span>
          </button>
          <button
            type="button"
            id="btn-open-join-code"
            onClick={() => setShowJoin(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 shadow-2xs transition hover:bg-slate-50 active:scale-[0.98]"
          >
            <KeyRound className="h-4 w-4 text-slate-500" />
            <span>Join Code</span>
          </button>
        </div>

        <InstallBanner />

        {/* Subscribed Challenge List */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="app-card h-36 animate-pulse bg-white/70 p-4" />
            ))}
          </div>
        ) : cards.length === 0 ? (
          <div className="app-card p-6 text-center">
            <p className="text-3xl">🌱</p>
            <h2 className="font-display mt-2 text-base font-bold text-slate-900">
              No subscribed challenges yet
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Browse public challenges in Discover or create a private one to invite friends.
            </p>
            <button
              type="button"
              onClick={() => navigate('/discover')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"
            >
              <Compass className="h-4 w-4" />
              Browse Public Challenges
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {cards.map((item) => {
              const { challenge, area, subscribers, subscriberCount, completedToday, myCompletedDaysThisMonth } = item
              const visibleAvatars = subscribers.slice(0, 4)
              const extraCount = Math.max(0, subscriberCount - visibleAvatars.length)

              return (
                <article
                  key={challenge.id}
                  id={`my-challenge-card-${challenge.id}`}
                  className="app-card overflow-hidden transition hover:border-slate-300/80"
                >
                  {/* Clickable top area navigates straight into the shared calendar */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/challenge/${challenge.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigate(`/challenge/${challenge.id}`)
                      }
                    }}
                    className="cursor-pointer p-4 pb-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <AreaPill area={area} />
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                          {challenge.visibility === 'PUBLIC' ? (
                            <>
                              <Globe className="h-3 w-3" /> Public
                            </>
                          ) : (
                            <>
                              <Lock className="h-3 w-3" /> Private
                            </>
                          )}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-teal-700">
                        {myCompletedDaysThisMonth}d this month
                      </span>
                    </div>

                    <h2 className="font-display mt-2.5 text-lg font-extrabold text-slate-900">
                      {challenge.title}
                    </h2>
                    {challenge.stake_note && (
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {challenge.stake_note}
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-1.5">
                          {visibleAvatars.map((p) => (
                            <AvatarBadge key={p.id} profile={p} size="sm" ring />
                          ))}
                          {extraCount > 0 && (
                            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-slate-100 px-1.5 text-[10px] font-bold text-slate-600 ring-2 ring-white">
                              +{extraCount}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                          {subscriberCount} {subscriberCount === 1 ? 'subscriber' : 'subscribers'}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-400">View calendar →</span>
                    </div>
                  </div>

                  {/* Quick Today Check-In Button */}
                  <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
                    <button
                      type="button"
                      id={`btn-quick-checkin-${challenge.id}`}
                      disabled={busyId === challenge.id}
                      onClick={() => void handleQuickCheckIn(challenge.id)}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition active:scale-[0.98] ${
                        completedToday
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-teal-600 text-white shadow-2xs hover:bg-teal-700'
                      }`}
                    >
                      {completedToday ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span>Completed Today</span>
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Check In Today</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {showCreate && areas.length > 0 && (
        <CreateChallengeModal
          areas={areas}
          onSubmit={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}
      {showJoin && <JoinCodeModal onJoin={handleJoin} onClose={() => setShowJoin(false)} />}
    </div>
  )
}
