import type { Profile } from '../domain/types'

interface AvatarBadgeProps {
  profile: Pick<Profile, 'display_name' | 'avatar_emoji' | 'avatar_color' | 'avatar_url'>
  size?: 'xs' | 'sm' | 'md' | 'lg'
  ring?: boolean
  className?: string
}

const SIZE_CLASSES: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  xs: 'h-5 w-5 text-[11px]',
  sm: 'h-7 w-7 text-xs',
  md: 'h-9 w-9 text-base',
  lg: 'h-14 w-14 text-2xl',
}

export function AvatarBadge({
  profile,
  size = 'md',
  ring = false,
  className = '',
}: AvatarBadgeProps) {
  const label = profile.avatar_emoji?.trim() || profile.display_name.slice(0, 1).toUpperCase()

  if (profile.avatar_url) {
    return (
      <img
        src={profile.avatar_url}
        alt={profile.display_name}
        title={profile.display_name}
        className={`inline-block shrink-0 rounded-full object-cover ${SIZE_CLASSES[size]} ${
          ring ? 'ring-2 ring-white shadow-xs' : ''
        } ${className}`}
      />
    )
  }

  return (
    <span
      title={profile.display_name}
      style={{ backgroundColor: profile.avatar_color || '#0d9488' }}
      className={`inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold text-white leading-none ${
        SIZE_CLASSES[size]
      } ${ring ? 'ring-2 ring-white shadow-xs' : ''} ${className}`}
    >
      {label}
    </span>
  )
}
