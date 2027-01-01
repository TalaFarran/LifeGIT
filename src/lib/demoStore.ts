import { generateInviteCode, getMonthBounds, getTodayKey, parseDateKey, toDateKey } from '../domain/calendar'
import type {
  Challenge,
  ChallengeComment,
  ChallengeSubscription,
  CheckIn,
  CreateChallengeInput,
  LifeArea,
  Profile,
} from '../domain/types'

const DEMO_STORAGE_KEY = 'life_git_demo_state_v1'

export interface DemoState {
  currentUserId: string
  areas: LifeArea[]
  profiles: Profile[]
  challenges: Challenge[]
  subscriptions: ChallengeSubscription[]
  checkIns: CheckIn[]
  comments: ChallengeComment[]
}

const DEMO_LISTENERS = new Set<() => void>()

export function subscribeDemoStore(listener: () => void): () => void {
  DEMO_LISTENERS.add(listener)
  return () => {
    DEMO_LISTENERS.delete(listener)
  }
}

function notifyDemoListeners() {
  DEMO_LISTENERS.forEach((fn) => fn())
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}

function daysAgoKey(todayKey: string, daysAgo: number): string {
  const d = parseDateKey(todayKey)
  d.setDate(d.getDate() - daysAgo)
  return toDateKey(d)
}

function buildInitialDemoState(): DemoState {
  const todayKey = getTodayKey()
  const todayDate = parseDateKey(todayKey)
  const { start, end } = getMonthBounds(todayDate.getFullYear(), todayDate.getMonth())
  const dayOfMonth = todayDate.getDate()

  const areas: LifeArea[] = [
    { id: 'area-health', slug: 'health', name: 'Health', subtitle: 'Mental & Physical', icon: '💚', color: '#10b981', sort_order: 1 },
    { id: 'area-growth', slug: 'growth', name: 'Growth', subtitle: 'Personal & Career', icon: '🌱', color: '#6366f1', sort_order: 2 },
    { id: 'area-social', slug: 'social', name: 'Social', subtitle: 'Friends & Family', icon: '🤝', color: '#f43f5e', sort_order: 3 },
    { id: 'area-chores', slug: 'chores', name: 'Chores', subtitle: 'Home & Life Admin', icon: '🧹', color: '#f59e0b', sort_order: 4 },
  ]

  const profiles: Profile[] = [
    { id: 'user-you', display_name: 'You', avatar_emoji: '🚀', avatar_color: '#0d9488', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-maya', display_name: 'Maya', avatar_emoji: '🦊', avatar_color: '#f43f5e', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-alex', display_name: 'Alex', avatar_emoji: '🏃', avatar_color: '#2563eb', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-sam', display_name: 'Sam', avatar_emoji: '📚', avatar_color: '#7c3aed', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-chloe', display_name: 'Chloe', avatar_emoji: '🌻', avatar_color: '#d97706', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-devon', display_name: 'Devon', avatar_emoji: '🎸', avatar_color: '#059669', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-priya', display_name: 'Priya', avatar_emoji: '✨', avatar_color: '#db2777', created_at: '2026-12-01T08:00:00Z' },
    { id: 'user-jordan', display_name: 'Jordan', avatar_emoji: '🏀', avatar_color: '#0284c7', created_at: '2026-12-01T08:00:00Z' },
  ]

  const challenges: Challenge[] = [
    // Subscribed by You (shown on "My Challenges" tab)
    {
      id: 'ch-read',
      creator_id: 'user-you',
      area_id: 'area-growth',
      title: 'Read 20 Mins / Day',
      description: 'Read a book or thoughtful article for 20 minutes — fiction or career growth both count.',
      visibility: 'PUBLIC',
      stake_note: "Winner picks next month's challenge 🏆",
      start_date: start,
      end_date: end,
      invite_code: 'READ20',
      created_at: '2026-12-28T10:00:00Z',
    },
    {
      id: 'ch-family',
      creator_id: 'user-maya',
      area_id: 'area-social',
      title: 'Call Family Weekly',
      description: 'Call or video-chat a family member at least once a week. Mark whichever day you called!',
      visibility: 'PRIVATE',
      stake_note: 'Loser buys coffee at month-end ☕',
      start_date: start,
      end_date: end,
      invite_code: 'FAM123',
      created_at: '2026-12-29T15:00:00Z',
    },
    {
      id: 'ch-walk',
      creator_id: 'user-alex',
      area_id: 'area-health',
      title: '30-Min Daily Walk',
      description: 'Get outside for a 30-minute walk, run, or light workout to clear your head.',
      visibility: 'PUBLIC',
      stake_note: 'Bragging rights & top podium spot 🥇',
      start_date: start,
      end_date: end,
      invite_code: 'WALK30',
      created_at: '2026-12-27T09:00:00Z',
    },
    // Unsubscribed Public Challenges (shown on "Discover" tab)
    {
      id: 'ch-tidy',
      creator_id: 'user-chloe',
      area_id: 'area-chores',
      title: '15-Min Nightly Tidy',
      description: 'Reset the kitchen, desk, or living room for 15 minutes before bed so mornings feel calm.',
      visibility: 'PUBLIC',
      stake_note: 'Cleanest apartment energy ✨',
      start_date: start,
      end_date: end,
      invite_code: 'TIDY15',
      created_at: '2027-01-01T11:30:00Z',
    },
    {
      id: 'ch-sleep',
      creator_id: 'user-priya',
      area_id: 'area-health',
      title: 'No Screens 30m Before Bed',
      description: 'Put the phone on the charger outside arms reach 30 minutes before sleeping.',
      visibility: 'PUBLIC',
      stake_note: 'Better sleep & bragging rights 😴',
      start_date: start,
      end_date: end,
      invite_code: 'SLEEP8',
      created_at: '2026-12-31T20:00:00Z',
    },
    {
      id: 'ch-learn',
      creator_id: 'user-sam',
      area_id: 'area-growth',
      title: 'Learn 1 New Thing',
      description: 'Watch a tutorial, practice a language, or write down one useful takeaway each day.',
      visibility: 'PUBLIC',
      stake_note: 'Share your favorite takeaway at month-end',
      start_date: start,
      end_date: end,
      invite_code: 'LEARN1',
      created_at: '2026-12-30T14:00:00Z',
    },
    {
      id: 'ch-friend',
      creator_id: 'user-devon',
      area_id: 'area-social',
      title: 'Check In With an Old Friend',
      description: 'Send a real voice note or text to someone you have not caught up with recently.',
      visibility: 'PUBLIC',
      stake_note: 'Keep friendships alive 💬',
      start_date: start,
      end_date: end,
      invite_code: 'PING27',
      created_at: '2026-12-31T09:00:00Z',
    },
  ]

  const subscriptions: ChallengeSubscription[] = [
    // ch-read (4 subscribers -> defaults to All!)
    { id: 'sub-1', challenge_id: 'ch-read', user_id: 'user-you', role: 'CREATOR', joined_at: '2026-12-28T10:00:00Z' },
    { id: 'sub-2', challenge_id: 'ch-read', user_id: 'user-maya', role: 'MEMBER', joined_at: '2026-12-28T11:00:00Z' },
    { id: 'sub-3', challenge_id: 'ch-read', user_id: 'user-alex', role: 'MEMBER', joined_at: '2026-12-28T12:00:00Z' },
    { id: 'sub-4', challenge_id: 'ch-read', user_id: 'user-sam', role: 'MEMBER', joined_at: '2026-12-29T09:00:00Z' },
    // ch-family (3 subscribers -> private friend group!)
    { id: 'sub-5', challenge_id: 'ch-family', user_id: 'user-maya', role: 'CREATOR', joined_at: '2026-12-29T15:00:00Z' },
    { id: 'sub-6', challenge_id: 'ch-family', user_id: 'user-you', role: 'MEMBER', joined_at: '2026-12-29T16:00:00Z' },
    { id: 'sub-7', challenge_id: 'ch-family', user_id: 'user-alex', role: 'MEMBER', joined_at: '2026-12-29T17:00:00Z' },
    // ch-walk (8 subscribers -> tests anti-clutter smart default & +N overflow!)
    ...profiles.map((p, idx) => ({
      id: `sub-walk-${idx}`,
      challenge_id: 'ch-walk',
      user_id: p.id,
      role: (p.id === 'user-alex' ? 'CREATOR' : 'MEMBER') as 'CREATOR' | 'MEMBER',
      joined_at: '2026-12-27T09:30:00Z',
    })),
    // Discover challenges (You are NOT subscribed)
    { id: 'sub-tidy-1', challenge_id: 'ch-tidy', user_id: 'user-chloe', role: 'CREATOR', joined_at: '2027-01-01T11:30:00Z' },
    { id: 'sub-tidy-2', challenge_id: 'ch-tidy', user_id: 'user-maya', role: 'MEMBER', joined_at: '2027-01-01T11:45:00Z' },
    { id: 'sub-tidy-3', challenge_id: 'ch-tidy', user_id: 'user-devon', role: 'MEMBER', joined_at: '2027-01-01T12:00:00Z' },
    { id: 'sub-sleep-1', challenge_id: 'ch-sleep', user_id: 'user-priya', role: 'CREATOR', joined_at: '2026-12-31T20:00:00Z' },
    { id: 'sub-sleep-2', challenge_id: 'ch-sleep', user_id: 'user-alex', role: 'MEMBER', joined_at: '2026-12-31T21:00:00Z' },
    { id: 'sub-sleep-3', challenge_id: 'ch-sleep', user_id: 'user-jordan', role: 'MEMBER', joined_at: '2026-12-31T22:00:00Z' },
    { id: 'sub-sleep-4', challenge_id: 'ch-sleep', user_id: 'user-sam', role: 'MEMBER', joined_at: '2027-01-01T08:00:00Z' },
    { id: 'sub-sleep-5', challenge_id: 'ch-sleep', user_id: 'user-chloe', role: 'MEMBER', joined_at: '2027-01-01T09:00:00Z' },
    { id: 'sub-learn-1', challenge_id: 'ch-learn', user_id: 'user-sam', role: 'CREATOR', joined_at: '2026-12-30T14:00:00Z' },
    { id: 'sub-learn-2', challenge_id: 'ch-learn', user_id: 'user-priya', role: 'MEMBER', joined_at: '2026-12-30T16:00:00Z' },
    { id: 'sub-friend-1', challenge_id: 'ch-friend', user_id: 'user-devon', role: 'CREATOR', joined_at: '2026-12-31T09:00:00Z' },
    { id: 'sub-friend-2', challenge_id: 'ch-friend', user_id: 'user-jordan', role: 'MEMBER', joined_at: '2026-12-31T10:00:00Z' },
  ]

  // Seed realistic check-ins across recent days (including earlier days in current month if dayOfMonth > 1, plus recent past days)
  const checkIns: CheckIn[] = []
  const addLog = (challengeId: string, userId: string, dateKey: string) => {
    checkIns.push({
      id: `ci-${challengeId}-${userId}-${dateKey}`,
      challenge_id: challengeId,
      user_id: userId,
      log_date: dateKey,
      status: 'COMPLETED',
      updated_at: `${dateKey}T18:00:00Z`,
    })
  }

  // Always seed today + past 10 days (so even on Jan 1, previous month / today look rich & alive!)
  const seedOffsets = dayOfMonth >= 6 ? [1, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5]

  // ch-read check-ins
  addLog('ch-read', 'user-maya', todayKey)
  addLog('ch-read', 'user-sam', todayKey)
  seedOffsets.forEach((offset) => {
    if (offset === 0) return
    const key = daysAgoKey(todayKey, offset)
    if (offset !== 3) addLog('ch-read', 'user-you', key)
    addLog('ch-read', 'user-maya', key)
    if (offset % 2 === 1) addLog('ch-read', 'user-alex', key)
    if (offset <= 4) addLog('ch-read', 'user-sam', key)
  })

  // ch-family (weekly rhythm — sparse, clean rest days!)
  addLog('ch-family', 'user-maya', todayKey)
  addLog('ch-family', 'user-you', daysAgoKey(todayKey, 2))
  addLog('ch-family', 'user-alex', daysAgoKey(todayKey, 4))

  // ch-walk (large 8-person public challenge — 6 people completed today to demonstrate 3 + +N overflow!)
  const walkTodayUsers = ['user-you', 'user-maya', 'user-alex', 'user-sam', 'user-chloe', 'user-devon']
  walkTodayUsers.forEach((u) => addLog('ch-walk', u, todayKey))
  for (let offset = 1; offset <= 5; offset++) {
    const key = daysAgoKey(todayKey, offset)
    profiles.forEach((p, idx) => {
      if ((idx + offset) % 3 !== 0) {
        addLog('ch-walk', p.id, key)
      }
    })
  }

  const comments: ChallengeComment[] = [
    {
      id: 'cmt-1',
      challenge_id: 'ch-read',
      user_id: 'user-maya',
      log_date: todayKey,
      body: 'Read 30 pages of Atomic Habits with morning coffee ☕📖',
      created_at: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    },
    {
      id: 'cmt-2',
      challenge_id: 'ch-read',
      user_id: 'user-sam',
      log_date: todayKey,
      body: 'Nice!! Just finished my 20 mins on the train.',
      created_at: new Date(Date.now() - 1000 * 60 * 24).toISOString(),
    },
    {
      id: 'cmt-3',
      challenge_id: 'ch-family',
      user_id: 'user-maya',
      log_date: todayKey,
      body: 'Video-called my mom for 45 mins — she showed me her new garden! 🌿',
      created_at: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    },
    {
      id: 'cmt-4',
      challenge_id: 'ch-walk',
      user_id: 'user-chloe',
      log_date: todayKey,
      body: 'Brisk 35-minute park loop before sunset 🌅',
      created_at: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    },
    {
      id: 'cmt-5',
      challenge_id: 'ch-walk',
      user_id: 'user-devon',
      log_date: todayKey,
      body: 'Listened to a podcast while walking — flew right by!',
      created_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
  ]

  return {
    currentUserId: 'user-you',
    areas,
    profiles,
    challenges,
    subscriptions,
    checkIns,
    comments,
  }
}

export function loadDemoState(): DemoState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoState
      if (parsed && Array.isArray(parsed.challenges) && Array.isArray(parsed.areas)) {
        return parsed
      }
    }
  } catch {
    // ignore storage errors and re-seed
  }
  const initial = buildInitialDemoState()
  saveDemoState(initial)
  return initial
}

export function saveDemoState(state: DemoState): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota errors
  }
  notifyDemoListeners()
}

export function resetDemoState(): DemoState {
  const fresh = buildInitialDemoState()
  saveDemoState(fresh)
  return fresh
}

export function demoUpdateProfile(patch: Partial<Pick<Profile, 'display_name' | 'avatar_emoji' | 'avatar_color'>>): Profile {
  const state = loadDemoState()
  const idx = state.profiles.findIndex((p) => p.id === state.currentUserId)
  if (idx === -1) throw new Error('Demo profile not found')
  state.profiles[idx] = { ...state.profiles[idx], ...patch }
  saveDemoState(state)
  return state.profiles[idx]
}

export function demoCreateChallenge(input: CreateChallengeInput): Challenge {
  const state = loadDemoState()
  const challenge: Challenge = {
    id: uid('ch'),
    creator_id: state.currentUserId,
    area_id: input.area_id,
    title: input.title.trim(),
    description: input.description.trim(),
    visibility: input.visibility,
    stake_note: input.stake_note.trim(),
    start_date: input.start_date,
    end_date: input.end_date,
    invite_code: generateInviteCode(),
    created_at: new Date().toISOString(),
  }
  state.challenges.unshift(challenge)
  state.subscriptions.push({
    id: uid('sub'),
    challenge_id: challenge.id,
    user_id: state.currentUserId,
    role: 'CREATOR',
    joined_at: new Date().toISOString(),
  })
  saveDemoState(state)
  return challenge
}

export function demoSubscribe(challengeId: string): void {
  const state = loadDemoState()
  const exists = state.subscriptions.some(
    (s) => s.challenge_id === challengeId && s.user_id === state.currentUserId,
  )
  if (!exists) {
    state.subscriptions.push({
      id: uid('sub'),
      challenge_id: challengeId,
      user_id: state.currentUserId,
      role: 'MEMBER',
      joined_at: new Date().toISOString(),
    })
    saveDemoState(state)
  }
}

export function demoUnsubscribe(challengeId: string): void {
  const state = loadDemoState()
  state.subscriptions = state.subscriptions.filter(
    (s) => !(s.challenge_id === challengeId && s.user_id === state.currentUserId),
  )
  saveDemoState(state)
}

export function demoJoinByCode(code: string): string {
  const state = loadDemoState()
  const normalized = code.trim().toUpperCase()
  const found = state.challenges.find((c) => c.invite_code.toUpperCase() === normalized)
  if (!found) {
    throw new Error(`No challenge found for code "${normalized}". Try FAM123, READ20, or TIDY15.`)
  }
  demoSubscribe(found.id)
  return found.id
}

export function demoToggleCheckIn(challengeId: string, logDate: string): boolean {
  const state = loadDemoState()
  const existingIdx = state.checkIns.findIndex(
    (c) =>
      c.challenge_id === challengeId &&
      c.user_id === state.currentUserId &&
      c.log_date === logDate,
  )
  if (existingIdx >= 0) {
    state.checkIns.splice(existingIdx, 1)
    saveDemoState(state)
    return false
  }
  state.checkIns.push({
    id: uid('ci'),
    challenge_id: challengeId,
    user_id: state.currentUserId,
    log_date: logDate,
    status: 'COMPLETED',
    updated_at: new Date().toISOString(),
  })
  saveDemoState(state)
  return true
}

export function demoAddComment(challengeId: string, body: string, logDate: string | null): ChallengeComment {
  const state = loadDemoState()
  const comment: ChallengeComment = {
    id: uid('cmt'),
    challenge_id: challengeId,
    user_id: state.currentUserId,
    log_date: logDate,
    body: body.trim(),
    created_at: new Date().toISOString(),
  }
  state.comments.unshift(comment)
  saveDemoState(state)
  return comment
}

export function demoDeleteComment(commentId: string): void {
  const state = loadDemoState()
  state.comments = state.comments.filter((c) => c.id !== commentId)
  saveDemoState(state)
}

const SIMULATED_MESSAGES = [
  'Just got it done — feeling awesome! 🔥',
  'Almost skipped today, glad I saw you all checking in!',
  'Knocked it out right before dinner 🙌',
  'Keeping the momentum going this month 💪',
  'Small wins add up fast!',
]

export function demoSimulateFriendActivity(challengeId: string): { friendName: string; dateKey: string } {
  const state = loadDemoState()
  const todayKey = getTodayKey()
  const subscriberIds = state.subscriptions
    .filter((s) => s.challenge_id === challengeId && s.user_id !== state.currentUserId)
    .map((s) => s.user_id)

  let friendId = subscriberIds.find(
    (uidCandidate) =>
      !state.checkIns.some(
        (c) => c.challenge_id === challengeId && c.user_id === uidCandidate && c.log_date === todayKey,
      ),
  )

  // If everyone already checked in today, invite a new demo friend into this challenge!
  if (!friendId) {
    const newFriend = state.profiles.find(
      (p) => p.id !== state.currentUserId && !subscriberIds.includes(p.id),
    )
    if (newFriend) {
      friendId = newFriend.id
      state.subscriptions.push({
        id: uid('sub'),
        challenge_id: challengeId,
        user_id: newFriend.id,
        role: 'MEMBER',
        joined_at: new Date().toISOString(),
      })
    } else {
      friendId = subscriberIds[0] ?? 'user-maya'
    }
  }

  const friend = state.profiles.find((p) => p.id === friendId) ?? state.profiles[1]

  const alreadyLogged = state.checkIns.some(
    (c) => c.challenge_id === challengeId && c.user_id === friend.id && c.log_date === todayKey,
  )
  if (!alreadyLogged) {
    state.checkIns.push({
      id: uid('ci'),
      challenge_id: challengeId,
      user_id: friend.id,
      log_date: todayKey,
      status: 'COMPLETED',
      updated_at: new Date().toISOString(),
    })
  }

  const body = SIMULATED_MESSAGES[Math.floor(Math.random() * SIMULATED_MESSAGES.length)]
  state.comments.unshift({
    id: uid('cmt'),
    challenge_id: challengeId,
    user_id: friend.id,
    log_date: todayKey,
    body,
    created_at: new Date().toISOString(),
  })

  saveDemoState(state)
  return { friendName: friend.display_name, dateKey: todayKey }
}
