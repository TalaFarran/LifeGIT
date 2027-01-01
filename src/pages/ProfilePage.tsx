import { Camera, Check, Cloud, LogOut, RotateCcw, Sparkles } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AvatarBadge } from '../components/AvatarBadge'
import { DemoBanner } from '../components/DemoBanner'
import { APP_CONFIG } from '../config/app'
import { useAuth } from '../context/AuthContext'
import { resetDemoState } from '../lib/demoStore'

const EMOJI_CHOICES = ['🚀', '🦊', '🏃', '📚', '🌱', '🌻', '🎸', '✨', '🏀', '☕', '🔥', '🧠', '🎯', '🌊']
const COLOR_CHOICES = ['#0d9488', '#2563eb', '#6366f1', '#f43f5e', '#d97706', '#059669', '#db2777', '#0284c7']

export function ProfilePage() {
  const { mode, user, isSupabaseConfigured, saveProfile, signOut, refreshProfile } = useAuth()

  const [displayName, setDisplayName] = useState(user?.display_name ?? '')
  const [avatarEmoji, setAvatarEmoji] = useState(user?.avatar_emoji ?? '🚀')
  const [avatarColor, setAvatarColor] = useState(user?.avatar_color ?? '#0d9488')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  if (!user) return null

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!displayName.trim()) return
    setSaving(true)
    try {
      await saveProfile({
        display_name: displayName.trim(),
        avatar_emoji: avatarEmoji,
        avatar_color: avatarColor,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setSaving(false)
    }
  }

  const handleResetDemo = () => {
    resetDemoState()
    void refreshProfile()
  }

  return (
    <div className="min-h-screen pb-24">
      <DemoBanner onReset={handleResetDemo} />

      <div className="mx-auto max-w-md px-4 pt-5">
        <header className="mb-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
            {APP_CONFIG.name} Account
          </p>
          <h1 className="font-display text-xl font-extrabold text-slate-900">Profile &amp; Icon</h1>
        </header>

        {/* Live Calendar Badge Preview + Editor */}
        <form onSubmit={(e) => void handleSave(e)} className="app-card mb-4 space-y-4 p-4">
          <div className="flex items-center gap-3.5">
            <AvatarBadge
              profile={{
                display_name: displayName || user.display_name,
                avatar_emoji: avatarEmoji,
                avatar_color: avatarColor,
                avatar_url: user.avatar_url,
              }}
              size="lg"
              ring
            />
            <div>
              <p className="font-display text-base font-extrabold text-slate-900">
                {displayName || user.display_name}
              </p>
              <p className="text-xs text-slate-500">
                How your tiny icon looks on shared calendars:
              </p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-2.5 py-1">
                <span className="text-[11px] font-bold text-slate-700">15</span>
                <AvatarBadge
                  profile={{
                    display_name: displayName || user.display_name,
                    avatar_emoji: avatarEmoji,
                    avatar_color: avatarColor,
                    avatar_url: user.avatar_url,
                  }}
                  size="xs"
                  ring
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="profile-display-name"
              className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              Display Name
            </label>
            <input
              id="profile-display-name"
              type="text"
              required
              maxLength={32}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Calendar Icon (Emoji or Initial)
              </label>
              <button
                type="button"
                onClick={() => setAvatarEmoji((displayName || 'Y').slice(0, 1).toUpperCase())}
                className="text-[11px] font-semibold text-teal-700 hover:underline"
              >
                Use Letter Initial
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_CHOICES.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setAvatarEmoji(em)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition ${
                    avatarEmoji === em
                      ? 'bg-slate-900 shadow-xs ring-2 ring-teal-500'
                      : 'bg-slate-100 hover:bg-slate-200/70'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Badge Color
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_CHOICES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Select color ${c}`}
                  onClick={() => setAvatarColor(c)}
                  style={{ backgroundColor: c }}
                  className={`h-7 w-7 rounded-full transition ${
                    avatarColor === c ? 'scale-110 ring-2 ring-slate-900 ring-offset-2' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Phase 2 Custom Photo Upload Note */}
          <div className="flex items-center gap-2.5 rounded-2xl border border-dashed border-slate-200 bg-slate-50/80 px-3 py-2.5 text-xs text-slate-500">
            <Camera className="h-4 w-4 shrink-0 text-slate-400" />
            <span>
              <strong className="text-slate-700">Custom photo upload</strong> for your tiny calendar icon is ready in our schema for Phase 2!
            </span>
          </div>

          <button
            type="submit"
            id="btn-save-profile"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-700 disabled:opacity-50"
          >
            {saved ? (
              <>
                <Check className="h-4 w-4" />
                <span>Saved!</span>
              </>
            ) : saving ? (
              <span>Saving...</span>
            ) : (
              <span>Save Profile</span>
            )}
          </button>
        </form>

        {/* Connection / Mode Status Card */}
        <div className="app-card space-y-3 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-2xl ${
                  mode === 'supabase'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                }`}
              >
                {mode === 'supabase' ? <Cloud className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {mode === 'supabase' ? 'Connected to Supabase' : 'Local Preview (Demo Mode)'}
                </p>
                <p className="text-xs text-slate-500">
                  {mode === 'supabase'
                    ? 'Live Realtime sync is active.'
                    : isSupabaseConfigured
                      ? 'Supabase is ready — sign out to log into a live account.'
                      : 'Add Supabase keys in Vercel/Cloudflare to turn on live multi-user sync.'}
                </p>
              </div>
            </div>
          </div>

          {mode === 'demo' && (
            <button
              type="button"
              onClick={handleResetDemo}
              className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Sample Demo Data
            </button>
          )}

          <button
            type="button"
            id="btn-sign-out"
            onClick={() => void signOut()}
            className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{mode === 'demo' ? 'Exit Demo Mode' : 'Sign Out'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
