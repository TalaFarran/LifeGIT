import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  Globe,
  Lock,
  LogOut,
  MessageCircle,
  Share2,
  Trophy,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AreaPill } from '../components/AreaPill'
import { CommentsFeed } from '../components/CommentsFeed'
import { DayDetailDrawer } from '../components/DayDetailDrawer'
import { DemoBanner } from '../components/DemoBanner'
import { MonthComparison } from '../components/MonthComparison'
import { MonthlyCalendar } from '../components/MonthlyCalendar'
import { useAuth } from '../context/AuthContext'
import { getDefaultSelectedSubscriberIds, getTodayKey } from '../domain/calendar'
import {
  deleteChallengeComment,
  fetchChallengeDetail,
  postChallengeComment,
  simulateDemoFriend,
  subscribeChallenge,
  subscribeToLiveChanges,
  toggleDailyCheckIn,
  unsubscribeChallenge,
  type ChallengeDetailData,
} from '../services/dataService'

type DetailTab = 'calendar' | 'comments' | 'compare'

export function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { mode, user } = useAuth()
  const navigate = useNavigate()

  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [monthIndex, setMonthIndex] = useState(now.getMonth())
  const [activeTab, setActiveTab] = useState<DetailTab>('calendar')
  const [detail, setDetail] = useState<ChallengeDetailData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([])
  const initializedFilterRef = useRef<string | null>(null)
  const [drawerDateKey, setDrawerDateKey] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = useCallback((msg: string) => {
    setToast(msg)
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600)
  }, [])

  const refresh = useCallback(async () => {
    if (!mode || !user || !id) return
    try {
      const data = await fetchChallengeDetail(mode, id, user.id)
      setDetail(data)
      if (data && initializedFilterRef.current !== data.challenge.id) {
        initializedFilterRef.current = data.challenge.id
        setSelectedUserIds(
          getDefaultSelectedSubscriberIds(
            data.subscribers.map((s) => s.id),
            user.id,
          ),
        )
      }
    } finally {
      setLoading(false)
    }
  }, [id, mode, user])

  useEffect(() => {
    void refresh()
    if (!mode || !id) return
    return subscribeToLiveChanges(mode, id, () => {
      void refresh()
    })
  }, [id, mode, refresh])

  const handleChangeMonth = (delta: number) => {
    const next = new Date(year, monthIndex + delta, 1)
    setYear(next.getFullYear())
    setMonthIndex(next.getMonth())
  }

  const handleToggleDate = async (dateKey: string) => {
    if (!mode || !user || !detail) return
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(18)
    }
    const completed = await toggleDailyCheckIn(mode, user.id, detail.challenge.id, dateKey)
    await refresh()
    showToast(completed ? 'Marked completed! ✓' : 'Completion removed')
  }

  const handleAddComment = async (body: string, logDate: string | null) => {
    if (!mode || !user || !detail) return
    await postChallengeComment(mode, user.id, detail.challenge.id, body, logDate)
    await refresh()
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!mode) return
    await deleteChallengeComment(mode, commentId)
    await refresh()
  }

  const handleShareInvite = async () => {
    if (!detail) return
    const url = `${window.location.origin}${import.meta.env.BASE_URL}#/join/${detail.challenge.invite_code}`
    const text = `Join my "${detail.challenge.title}" challenge on Life Git! Code: ${detail.challenge.invite_code}`
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: detail.challenge.title, text, url })
        return
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      showToast(`Invite copied! Code: ${detail.challenge.invite_code}`)
    } catch {
      showToast(`Share code: ${detail.challenge.invite_code}`)
    }
  }

  const handleLeave = async () => {
    if (!mode || !user || !detail) return
    await unsubscribeChallenge(mode, user.id, detail.challenge.id)
    navigate('/')
  }

  const handleJoinNow = async () => {
    if (!mode || !user || !detail) return
    await subscribeChallenge(mode, user.id, detail.challenge.id)
    await refresh()
    showToast('Subscribed! You can now log days & comment.')
  }

  const handleSimulateFriend = () => {
    if (!detail) return
    const res = simulateDemoFriend(detail.challenge.id)
    void refresh()
    showToast(`${res.friendName} checked in & commented!`)
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-md px-4 pt-8">
        <div className="app-card h-72 animate-pulse bg-white/70 p-4" />
      </div>
    )
  }

  if (!detail || !user) {
    return (
      <div className="mx-auto max-w-md px-4 pt-12 text-center">
        <h1 className="font-display text-lg font-bold text-slate-900">Challenge not found</h1>
        <p className="mt-1 text-xs text-slate-500">
          It may be private or no longer exist.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="mt-4 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white"
        >
          Back to My Challenges
        </button>
      </div>
    )
  }

  const todayKey = getTodayKey()
  const completedToday = detail.checkIns.some(
    (c) => c.user_id === user.id && c.log_date === todayKey && c.status === 'COMPLETED',
  )

  const drawerCompleterProfiles = drawerDateKey
    ? detail.checkIns
        .filter((c) => c.log_date === drawerDateKey && c.status === 'COMPLETED')
        .map((c) => detail.profilesById[c.user_id])
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
    : []

  const drawerCompletedByMe = drawerDateKey
    ? detail.checkIns.some(
        (c) => c.log_date === drawerDateKey && c.user_id === user.id && c.status === 'COMPLETED',
      )
    : false

  return (
    <div className="min-h-screen pb-28">
      <DemoBanner onSimulateFriend={handleSimulateFriend} onReset={() => void refresh()} />

      <div className="mx-auto max-w-md px-4 pt-4">
        {/* Top Bar */}
        <header className="mb-4 flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-start gap-2">
            <button
              type="button"
              id="btn-back-challenges"
              aria-label="Back to My Challenges"
              onClick={() => navigate('/')}
              className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <AreaPill area={detail.area} />
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  {detail.challenge.visibility === 'PUBLIC' ? (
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
              <h1 className="font-display mt-1 truncate text-lg font-extrabold text-slate-900">
                {detail.challenge.title}
              </h1>
              <p className="text-xs text-slate-500">
                {detail.subscribers.length} subscribers • Code:{' '}
                <span className="font-mono font-bold text-slate-700">
                  {detail.challenge.invite_code}
                </span>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              id="btn-share-invite"
              onClick={() => void handleShareInvite()}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 shadow-2xs hover:bg-slate-50"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>Share</span>
            </button>
            {detail.isSubscribed && (
              <button
                type="button"
                aria-label="Unsubscribe from challenge"
                title="Unsubscribe"
                onClick={() => void handleLeave()}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:text-rose-600"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </header>

        {/* Toast */}
        {toast && (
          <div className="animate-slide-up mb-3 rounded-2xl bg-slate-900 px-3.5 py-2 text-center text-xs font-semibold text-white shadow-md">
            {toast}
          </div>
        )}

        {!detail.isSubscribed && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-teal-200 bg-teal-50 p-3 text-xs text-teal-950">
            <span className="font-semibold">Subscribe to log your days &amp; join comments.</span>
            <button
              type="button"
              onClick={() => void handleJoinNow()}
              className="rounded-full bg-teal-600 px-3.5 py-1.5 font-bold text-white"
            >
              + Subscribe
            </button>
          </div>
        )}

        {/* 3-Tab Switcher: Calendar | Comments | Compare */}
        <div className="mb-4 grid grid-cols-3 rounded-2xl bg-slate-200/70 p-1">
          <button
            type="button"
            id="detail-tab-calendar"
            onClick={() => setActiveTab('calendar')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              activeTab === 'calendar' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Calendar</span>
          </button>
          <button
            type="button"
            id="detail-tab-comments"
            onClick={() => setActiveTab('comments')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              activeTab === 'comments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Comments ({detail.comments.length})</span>
          </button>
          <button
            type="button"
            id="detail-tab-compare"
            onClick={() => setActiveTab('compare')}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
              activeTab === 'compare' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <Trophy className="h-3.5 w-3.5" />
            <span>Compare</span>
          </button>
        </div>

        {/* Tab Body */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            <MonthlyCalendar
              year={year}
              monthIndex={monthIndex}
              onChangeMonth={handleChangeMonth}
              subscribers={detail.subscribers}
              profilesById={detail.profilesById}
              checkIns={detail.checkIns}
              comments={detail.comments}
              currentUserId={user.id}
              selectedUserIds={selectedUserIds}
              onChangeSelectedUserIds={setSelectedUserIds}
              onSelectDay={(dateKey) => setDrawerDateKey(dateKey)}
            />

            {/* Quick Today Check-In Card */}
            {detail.isSubscribed && (
              <div className="app-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                      Quick Check-In
                    </p>
                    <p className="text-sm font-bold text-slate-900">
                      Did you complete this today?
                    </p>
                  </div>
                  <button
                    type="button"
                    id="btn-today-quick-toggle"
                    onClick={() => void handleToggleDate(todayKey)}
                    className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-bold transition active:scale-95 ${
                      completedToday
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'bg-teal-600 text-white shadow-xs hover:bg-teal-700'
                    }`}
                  >
                    {completedToday ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>Done Today</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Mark Done</span>
                      </>
                    )}
                  </button>
                </div>
                {detail.challenge.description && (
                  <p className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-500">
                    {detail.challenge.description}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="app-card p-4">
            <div className="mb-3">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Group Comments
              </h2>
              <p className="text-xs text-slate-500">
                Visible to all subscribers of this challenge — cheer each other on!
              </p>
            </div>
            <CommentsFeed
              comments={detail.comments}
              profilesById={detail.profilesById}
              currentUserId={user.id}
              canPost={detail.isSubscribed}
              onSubmitComment={(body) => handleAddComment(body, todayKey)}
              onDeleteComment={handleDeleteComment}
            />
          </div>
        )}

        {activeTab === 'compare' && (
          <MonthComparison
            challenge={detail.challenge}
            area={detail.area}
            subscribers={detail.subscribers}
            checkIns={detail.checkIns}
            year={year}
            monthIndex={monthIndex}
            currentUserId={user.id}
          />
        )}
      </div>

      {/* Day Detail Drawer (Edit Past/Today + View All +N Completers + Day Comments) */}
      {drawerDateKey && (
        <DayDetailDrawer
          dateKey={drawerDateKey}
          challengeTitle={detail.challenge.title}
          isSubscribed={detail.isSubscribed}
          isCompletedByMe={drawerCompletedByMe}
          completerProfiles={drawerCompleterProfiles}
          comments={detail.comments}
          profilesById={detail.profilesById}
          currentUserId={user.id}
          onToggleMyCompletion={() => handleToggleDate(drawerDateKey)}
          onAddComment={(body) => handleAddComment(body, drawerDateKey)}
          onDeleteComment={handleDeleteComment}
          onClose={() => setDrawerDateKey(null)}
        />
      )}
    </div>
  )
}
