import { generateInviteCode, getMonthPrefix, getTodayKey } from '../domain/calendar'
import type {
  Challenge,
  ChallengeCardItem,
  ChallengeComment,
  CheckIn,
  CreateChallengeInput,
  LifeArea,
  Profile,
} from '../domain/types'
import {
  demoAddComment,
  demoCreateChallenge,
  demoDeleteComment,
  demoJoinByCode,
  demoSimulateFriendActivity,
  demoSubscribe,
  demoToggleCheckIn,
  demoUnsubscribe,
  demoUpdateProfile,
  loadDemoState,
  subscribeDemoStore,
} from '../lib/demoStore'
import { supabase } from '../lib/supabase'

export type AppMode = 'demo' | 'supabase'

export interface ChallengeDetailData {
  challenge: Challenge
  area: LifeArea
  subscribers: Profile[]
  isSubscribed: boolean
  checkIns: CheckIn[]
  comments: ChallengeComment[]
  profilesById: Record<string, Profile>
}

export async function fetchLifeAreas(mode: AppMode): Promise<LifeArea[]> {
  if (mode === 'demo') {
    return loadDemoState().areas
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase
    .from('life_areas')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error) throw error
  return (data ?? []) as LifeArea[]
}

export async function fetchCurrentProfile(mode: AppMode, userId: string): Promise<Profile> {
  if (mode === 'demo') {
    const state = loadDemoState()
    const profile = state.profiles.find((p) => p.id === state.currentUserId)
    if (!profile) throw new Error('Demo user not found')
    return profile
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) throw error
  return data as Profile
}

export async function updateUserProfile(
  mode: AppMode,
  userId: string,
  patch: Partial<Pick<Profile, 'display_name' | 'avatar_emoji' | 'avatar_color'>>,
): Promise<Profile> {
  if (mode === 'demo') {
    return demoUpdateProfile(patch)
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw error
  return data as Profile
}

export async function fetchChallengeCards(
  mode: AppMode,
  userId: string,
): Promise<{ areas: LifeArea[]; cards: ChallengeCardItem[] }> {
  const todayKey = getTodayKey()
  const now = new Date()
  const monthPrefix = getMonthPrefix(now.getFullYear(), now.getMonth())

  if (mode === 'demo') {
    const state = loadDemoState()
    const areasById = Object.fromEntries(state.areas.map((a) => [a.id, a]))
    const profilesById = Object.fromEntries(state.profiles.map((p) => [p.id, p]))

    const cards: ChallengeCardItem[] = state.challenges.map((challenge) => {
      const subs = state.subscriptions.filter((s) => s.challenge_id === challenge.id)
      const subscribers = subs
        .map((s) => profilesById[s.user_id])
        .filter((p): p is Profile => Boolean(p))
      const isSubscribed = subs.some((s) => s.user_id === userId)
      const myCheckIns = state.checkIns.filter(
        (c) =>
          c.challenge_id === challenge.id &&
          c.user_id === userId &&
          c.status === 'COMPLETED',
      )
      const myCompletedDaysThisMonth = myCheckIns.filter((c) =>
        c.log_date.startsWith(monthPrefix),
      ).length
      const completedToday = myCheckIns.some((c) => c.log_date === todayKey)

      return {
        challenge,
        area: areasById[challenge.area_id] ?? state.areas[0],
        subscribers,
        subscriberCount: subs.length,
        isSubscribed,
        myCompletedDaysThisMonth,
        completedToday,
      }
    })

    return { areas: state.areas, cards }
  }

  if (!supabase) throw new Error('Supabase is not configured.')

  const [areasRes, challengesRes, subsRes, profilesRes, myCheckInsRes] = await Promise.all([
    supabase.from('life_areas').select('*').order('sort_order', { ascending: true }),
    supabase.from('challenges').select('*').order('created_at', { ascending: false }),
    supabase.from('challenge_subscriptions').select('*'),
    supabase.from('profiles').select('*'),
    supabase
      .from('check_ins')
      .select('*')
      .eq('user_id', userId)
      .gte('log_date', `${monthPrefix}-01`),
  ])

  if (areasRes.error) throw areasRes.error
  if (challengesRes.error) throw challengesRes.error
  if (subsRes.error) throw subsRes.error
  if (profilesRes.error) throw profilesRes.error
  if (myCheckInsRes.error) throw myCheckInsRes.error

  const areas = (areasRes.data ?? []) as LifeArea[]
  const challenges = (challengesRes.data ?? []) as Challenge[]
  const subs = (subsRes.data ?? []) as Array<{ challenge_id: string; user_id: string }>
  const profiles = (profilesRes.data ?? []) as Profile[]
  const myCheckIns = (myCheckInsRes.data ?? []) as CheckIn[]

  const areasById = Object.fromEntries(areas.map((a) => [a.id, a]))
  const profilesById = Object.fromEntries(profiles.map((p) => [p.id, p]))

  const cards: ChallengeCardItem[] = challenges.map((challenge) => {
    const cSubs = subs.filter((s) => s.challenge_id === challenge.id)
    const subscribers = cSubs
      .map((s) => profilesById[s.user_id])
      .filter((p): p is Profile => Boolean(p))
    const isSubscribed = cSubs.some((s) => s.user_id === userId)
    const cMine = myCheckIns.filter(
      (c) => c.challenge_id === challenge.id && c.status === 'COMPLETED',
    )

    return {
      challenge,
      area: areasById[challenge.area_id] ?? areas[0],
      subscribers,
      subscriberCount: cSubs.length,
      isSubscribed,
      myCompletedDaysThisMonth: cMine.filter((c) => c.log_date.startsWith(monthPrefix)).length,
      completedToday: cMine.some((c) => c.log_date === todayKey),
    }
  })

  return { areas, cards }
}

export async function fetchChallengeDetail(
  mode: AppMode,
  challengeId: string,
  userId: string,
): Promise<ChallengeDetailData | null> {
  if (mode === 'demo') {
    const state = loadDemoState()
    const challenge = state.challenges.find((c) => c.id === challengeId)
    if (!challenge) return null
    const area = state.areas.find((a) => a.id === challenge.area_id) ?? state.areas[0]
    const profilesById = Object.fromEntries(state.profiles.map((p) => [p.id, p]))
    const subs = state.subscriptions.filter((s) => s.challenge_id === challengeId)
    const subscribers = subs
      .map((s) => profilesById[s.user_id])
      .filter((p): p is Profile => Boolean(p))
    const isSubscribed = subs.some((s) => s.user_id === userId)
    const checkIns = state.checkIns.filter((c) => c.challenge_id === challengeId)
    const comments = state.comments
      .filter((c) => c.challenge_id === challengeId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))

    return {
      challenge,
      area,
      subscribers,
      isSubscribed,
      checkIns,
      comments,
      profilesById,
    }
  }

  if (!supabase) throw new Error('Supabase is not configured.')

  const { data: challengeData, error: cErr } = await supabase
    .from('challenges')
    .select('*')
    .eq('id', challengeId)
    .maybeSingle()
  if (cErr) throw cErr
  if (!challengeData) return null
  const challenge = challengeData as Challenge

  const [areaRes, subsRes, checkInsRes, commentsRes, profilesRes] = await Promise.all([
    supabase.from('life_areas').select('*').eq('id', challenge.area_id).single(),
    supabase.from('challenge_subscriptions').select('*').eq('challenge_id', challengeId),
    supabase.from('check_ins').select('*').eq('challenge_id', challengeId),
    supabase
      .from('challenge_comments')
      .select('*')
      .eq('challenge_id', challengeId)
      .order('created_at', { ascending: false }),
    supabase.from('profiles').select('*'),
  ])

  if (areaRes.error) throw areaRes.error
  if (subsRes.error) throw subsRes.error
  if (checkInsRes.error) throw checkInsRes.error
  if (commentsRes.error) throw commentsRes.error
  if (profilesRes.error) throw profilesRes.error

  const profiles = (profilesRes.data ?? []) as Profile[]
  const profilesById = Object.fromEntries(profiles.map((p) => [p.id, p]))
  const subs = (subsRes.data ?? []) as Array<{ user_id: string }>
  const subscribers = subs
    .map((s) => profilesById[s.user_id])
    .filter((p): p is Profile => Boolean(p))

  return {
    challenge,
    area: areaRes.data as LifeArea,
    subscribers,
    isSubscribed: subs.some((s) => s.user_id === userId),
    checkIns: (checkInsRes.data ?? []) as CheckIn[],
    comments: (commentsRes.data ?? []) as ChallengeComment[],
    profilesById,
  }
}

export async function createChallenge(
  mode: AppMode,
  userId: string,
  input: CreateChallengeInput,
): Promise<Challenge> {
  if (mode === 'demo') {
    return demoCreateChallenge(input)
  }
  if (!supabase) throw new Error('Supabase is not configured.')

  const invite_code = generateInviteCode()
  const { data, error } = await supabase
    .from('challenges')
    .insert({
      creator_id: userId,
      area_id: input.area_id,
      title: input.title.trim(),
      description: input.description.trim(),
      visibility: input.visibility,
      stake_note: input.stake_note.trim(),
      start_date: input.start_date,
      end_date: input.end_date,
      invite_code,
    })
    .select('*')
    .single()
  if (error) throw error

  const challenge = data as Challenge
  const { error: subErr } = await supabase.from('challenge_subscriptions').insert({
    challenge_id: challenge.id,
    user_id: userId,
    role: 'CREATOR',
  })
  if (subErr) throw subErr
  return challenge
}

export async function subscribeChallenge(
  mode: AppMode,
  userId: string,
  challengeId: string,
): Promise<void> {
  if (mode === 'demo') {
    demoSubscribe(challengeId)
    return
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('challenge_subscriptions').upsert(
    { challenge_id: challengeId, user_id: userId, role: 'MEMBER' },
    { onConflict: 'challenge_id,user_id' },
  )
  if (error) throw error
}

export async function unsubscribeChallenge(
  mode: AppMode,
  userId: string,
  challengeId: string,
): Promise<void> {
  if (mode === 'demo') {
    demoUnsubscribe(challengeId)
    return
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase
    .from('challenge_subscriptions')
    .delete()
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
  if (error) throw error
}

export async function joinChallengeByCode(mode: AppMode, code: string): Promise<string> {
  if (mode === 'demo') {
    return demoJoinByCode(code)
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { data, error } = await supabase.rpc('join_challenge_by_code', {
    p_code: code.trim().toUpperCase(),
  })
  if (error) throw error
  return data as string
}

export async function toggleDailyCheckIn(
  mode: AppMode,
  userId: string,
  challengeId: string,
  logDate: string,
): Promise<boolean> {
  if (mode === 'demo') {
    return demoToggleCheckIn(challengeId, logDate)
  }
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data: existing, error: fetchErr } = await supabase
    .from('check_ins')
    .select('id')
    .eq('challenge_id', challengeId)
    .eq('user_id', userId)
    .eq('log_date', logDate)
    .maybeSingle()

  if (fetchErr) throw fetchErr

  if (existing) {
    const { error: delErr } = await supabase.from('check_ins').delete().eq('id', existing.id)
    if (delErr) throw delErr
    return false
  }

  const { error: insErr } = await supabase.from('check_ins').insert({
    challenge_id: challengeId,
    user_id: userId,
    log_date: logDate,
    status: 'COMPLETED',
  })
  if (insErr) throw insErr
  return true
}

export async function postChallengeComment(
  mode: AppMode,
  userId: string,
  challengeId: string,
  body: string,
  logDate: string | null,
): Promise<ChallengeComment> {
  if (mode === 'demo') {
    return demoAddComment(challengeId, body, logDate)
  }
  if (!supabase) throw new Error('Supabase is not configured.')

  const { data, error } = await supabase
    .from('challenge_comments')
    .insert({
      challenge_id: challengeId,
      user_id: userId,
      log_date: logDate,
      body: body.trim(),
    })
    .select('*')
    .single()

  if (error) throw error
  return data as ChallengeComment
}

export async function deleteChallengeComment(
  mode: AppMode,
  commentId: string,
): Promise<void> {
  if (mode === 'demo') {
    demoDeleteComment(commentId)
    return
  }
  if (!supabase) throw new Error('Supabase is not configured.')
  const { error } = await supabase.from('challenge_comments').delete().eq('id', commentId)
  if (error) throw error
}

export function simulateDemoFriend(challengeId: string) {
  return demoSimulateFriendActivity(challengeId)
}

export function subscribeToLiveChanges(
  mode: AppMode,
  challengeId: string | null,
  onChange: () => void,
): () => void {
  if (mode === 'demo') {
    return subscribeDemoStore(onChange)
  }
  if (!supabase) return () => {}

  const channelName = challengeId ? `challenge-${challengeId}` : 'global-challenges'
  const filter = challengeId ? `challenge_id=eq.${challengeId}` : undefined

  const channel = supabase
    .channel(channelName)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'check_ins', filter }, onChange)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'challenge_comments', filter },
      onChange,
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'challenge_subscriptions', filter },
      onChange,
    )
    .on('postgres_changes', { event: '*', schema: 'public', table: 'challenges' }, onChange)
    .subscribe()

  return () => {
    void supabase?.removeChannel(channel)
  }
}
