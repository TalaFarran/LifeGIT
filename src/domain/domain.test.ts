import { describe, expect, it } from 'vitest'
import {
  buildMonthGrid,
  calculateStreaks,
  filterAndSortDiscoverChallenges,
  getDayVisibleCompleters,
  getDefaultSelectedSubscriberIds,
} from './calendar'
import { buildMonthSummaryText, computeMonthStandings } from './standings'
import type { Challenge, ChallengeCardItem, CheckIn, LifeArea, Profile } from './types'

const healthArea: LifeArea = {
  id: 'area-health',
  slug: 'health',
  name: 'Health',
  subtitle: 'Mental & Physical',
  icon: '💚',
  color: '#10b981',
  sort_order: 1,
}

const growthArea: LifeArea = {
  id: 'area-growth',
  slug: 'growth',
  name: 'Growth',
  subtitle: 'Personal & Career',
  icon: '🌱',
  color: '#6366f1',
  sort_order: 2,
}

const mkProfile = (id: string, name: string): Profile => ({
  id,
  display_name: name,
  avatar_emoji: name[0],
  avatar_color: '#0d9488',
  created_at: '2027-01-01T00:00:00Z',
})

describe('buildMonthGrid (editable past days, locked future days)', () => {
  it('allows editing today and any past day, while locking future days', () => {
    const cells = buildMonthGrid(2027, 0, '2027-01-15')
    const jan1 = cells.find((c) => c.dateKey === '2027-01-01')
    const jan15 = cells.find((c) => c.dateKey === '2027-01-15')
    const jan16 = cells.find((c) => c.dateKey === '2027-01-16')

    expect(jan1?.isEditable).toBe(true)
    expect(jan1?.isFuture).toBe(false)
    expect(jan15?.isToday).toBe(true)
    expect(jan15?.isEditable).toBe(true)
    expect(jan16?.isFuture).toBe(true)
    expect(jan16?.isEditable).toBe(false)
  })
})

describe('anti-clutter calendar rules', () => {
  it('defaults to All for <= 4 subscribers and Just Me for > 4 subscribers', () => {
    expect(getDefaultSelectedSubscriberIds(['u1', 'u2', 'u3', 'u4'], 'u1')).toEqual([])
    expect(getDefaultSelectedSubscriberIds(['u1', 'u2', 'u3', 'u4', 'u5'], 'u1')).toEqual(['u1'])
  })

  it('caps visible icons at 3 + overflow count and always prioritizes currentUserId', () => {
    const result = getDayVisibleCompleters(['u2', 'u3', 'u4', 'u1', 'u5'], [], 'u1', 3)
    expect(result.visibleIds).toEqual(['u1', 'u2', 'u3'])
    expect(result.overflowCount).toBe(2)
    expect(result.allMatchingIds).toHaveLength(5)
  })

  it('filters icons when multi-selecting specific subscribers (e.g., You + Maya)', () => {
    const result = getDayVisibleCompleters(['u1', 'u2', 'u3', 'u4'], ['u1', 'u3'], 'u1', 3)
    expect(result.visibleIds).toEqual(['u1', 'u3'])
    expect(result.overflowCount).toBe(0)
  })
})

describe('calculateStreaks', () => {
  it('calculates current and longest streaks cleanly', () => {
    const res = calculateStreaks(
      ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04', '2027-01-14', '2027-01-15'],
      '2027-01-15',
    )
    expect(res.longestStreak).toBe(4)
    expect(res.currentStreak).toBe(2)
  })
})

describe('filterAndSortDiscoverChallenges', () => {
  const mkItem = (
    id: string,
    area: LifeArea,
    visibility: 'PUBLIC' | 'PRIVATE',
    isSubscribed: boolean,
    createdAt: string,
    subscriberCount: number,
  ): ChallengeCardItem => ({
    challenge: {
      id,
      creator_id: 'u1',
      area_id: area.id,
      title: `Challenge ${id}`,
      description: '',
      visibility,
      stake_note: '',
      start_date: '2027-01-01',
      end_date: '2027-01-31',
      invite_code: `CD${id}`,
      created_at: createdAt,
    },
    area,
    subscribers: [],
    subscriberCount,
    isSubscribed,
    myCompletedDaysThisMonth: 0,
    completedToday: false,
  })

  it('excludes subscribed and private challenges and sorts by newest or area', () => {
    const items = [
      mkItem('sub', healthArea, 'PUBLIC', true, '2027-01-10T00:00:00Z', 10),
      mkItem('priv', healthArea, 'PRIVATE', false, '2027-01-11T00:00:00Z', 2),
      mkItem('old-health', healthArea, 'PUBLIC', false, '2027-01-02T00:00:00Z', 5),
      mkItem('new-growth', growthArea, 'PUBLIC', false, '2027-01-09T00:00:00Z', 12),
    ]

    const byNewest = filterAndSortDiscoverChallenges(items, 'all', 'newest')
    expect(byNewest.map((i) => i.challenge.id)).toEqual(['new-growth', 'old-health'])

    const byArea = filterAndSortDiscoverChallenges(items, 'all', 'area')
    expect(byArea.map((i) => i.challenge.id)).toEqual(['old-health', 'new-growth'])

    const onlyGrowth = filterAndSortDiscoverChallenges(items, 'growth', 'newest')
    expect(onlyGrowth.map((i) => i.challenge.id)).toEqual(['new-growth'])
  })
})

describe('computeMonthStandings & summary', () => {
  it('ranks subscribers by completed days then longest streak', () => {
    const subs = [mkProfile('u1', 'You'), mkProfile('u2', 'Maya'), mkProfile('u3', 'Alex')]
    const checkIns: CheckIn[] = [
      { id: '1', challenge_id: 'c1', user_id: 'u2', log_date: '2027-01-01', status: 'COMPLETED', updated_at: '' },
      { id: '2', challenge_id: 'c1', user_id: 'u2', log_date: '2027-01-02', status: 'COMPLETED', updated_at: '' },
      { id: '3', challenge_id: 'c1', user_id: 'u2', log_date: '2027-01-03', status: 'COMPLETED', updated_at: '' },
      { id: '4', challenge_id: 'c1', user_id: 'u1', log_date: '2027-01-01', status: 'COMPLETED', updated_at: '' },
      { id: '5', challenge_id: 'c1', user_id: 'u1', log_date: '2027-01-02', status: 'COMPLETED', updated_at: '' },
      { id: '6', challenge_id: 'c1', user_id: 'u3', log_date: '2027-01-01', status: 'COMPLETED', updated_at: '' },
      { id: '7', challenge_id: 'c1', user_id: 'u3', log_date: '2027-01-04', status: 'COMPLETED', updated_at: '' },
    ]

    const standings = computeMonthStandings(subs, checkIns, 2027, 0, '2027-01-04')
    expect(standings.map((s) => s.profile.display_name)).toEqual(['Maya', 'You', 'Alex'])
    expect(standings[0].completedDays).toBe(3)
    expect(standings[1].longestStreak).toBe(2)
    expect(standings[2].longestStreak).toBe(1)

    const challenge: Challenge = {
      id: 'c1',
      creator_id: 'u1',
      area_id: growthArea.id,
      title: 'Read 20 Mins',
      description: '',
      visibility: 'PUBLIC',
      stake_note: 'Winner picks next month',
      start_date: '2027-01-01',
      end_date: '2027-01-31',
      invite_code: 'READ20',
      created_at: '',
    }

    const summary = buildMonthSummaryText(challenge, growthArea, standings, 'January 2027')
    expect(summary).toContain('🥇 Maya: 3 days')
    expect(summary).toContain('Stake: Winner picks next month')
    expect(summary).toContain('Life Git')
  })
})
