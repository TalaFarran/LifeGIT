export type ChallengeVisibility = 'PUBLIC' | 'PRIVATE'

export type DiscoverSortBy = 'newest' | 'area' | 'popular'

export interface LifeArea {
  id: string
  slug: string
  name: string
  subtitle: string
  icon: string
  color: string
  sort_order: number
}

export interface Profile {
  id: string
  display_name: string
  avatar_emoji: string
  avatar_color: string
  avatar_url?: string | null
  created_at: string
}

export interface Challenge {
  id: string
  creator_id: string
  area_id: string
  title: string
  description: string
  visibility: ChallengeVisibility
  stake_note: string
  start_date: string
  end_date: string
  invite_code: string
  created_at: string
}

export interface ChallengeSubscription {
  id: string
  challenge_id: string
  user_id: string
  role: 'CREATOR' | 'MEMBER'
  joined_at: string
}

export interface CheckIn {
  id: string
  challenge_id: string
  user_id: string
  log_date: string
  status: 'COMPLETED'
  updated_at: string
}

export interface ChallengeComment {
  id: string
  challenge_id: string
  user_id: string
  log_date: string | null
  body: string
  created_at: string
}

export interface ChallengeCardItem {
  challenge: Challenge
  area: LifeArea
  subscribers: Profile[]
  subscriberCount: number
  isSubscribed: boolean
  myCompletedDaysThisMonth: number
  completedToday: boolean
}

export interface CalendarCell {
  dateKey: string
  dayNumber: number
  inCurrentMonth: boolean
  isToday: boolean
  isFuture: boolean
  isEditable: boolean
}

export interface StandingEntry {
  profile: Profile
  rank: number
  completedDays: number
  elapsedDays: number
  completionPct: number
  longestStreak: number
  currentStreak: number
}

export interface CreateChallengeInput {
  area_id: string
  title: string
  description: string
  visibility: ChallengeVisibility
  stake_note: string
  start_date: string
  end_date: string
}
