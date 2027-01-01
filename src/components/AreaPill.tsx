import type { LifeArea } from '../domain/types'

interface AreaPillProps {
  area: LifeArea
  size?: 'sm' | 'md'
}

export function AreaPill({ area, size = 'sm' }: AreaPillProps) {
  return (
    <span
      style={{
        backgroundColor: `${area.color}18`,
        color: area.color,
      }}
      className={`inline-flex items-center gap-1 rounded-full font-semibold leading-none ${
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'
      }`}
    >
      <span aria-hidden="true">{area.icon}</span>
      <span>{area.name}</span>
    </span>
  )
}
