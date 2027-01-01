import { ArrowRight, CheckCircle2, Lock, Mail, Sparkles, User as UserIcon } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { AvatarBadge } from '../components/AvatarBadge'
import { APP_CONFIG } from '../config/app'
import { useAuth } from '../context/AuthContext'

const AVATAR_EMOJIS = ['🚀', '🦊', '🏃', '📚', '🌱', '🌻', '🎸', '✨', '🏀', '☕', '🔥', '🧠']
const AVATAR_COLORS = ['#0d9488', '#2563eb', '#6366f1', '#f43f5e', '#d97706', '#059669', '#db2777', '#0284c7']

export function AuthPage() {
  const { enterDemoMode, signInWithEmail, signUpWithEmail, isSupabaseConfigured } = useAuth()

  const [tab, setTab] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [avatarEmoji, setAvatarEmoji] = useState('🚀')
  const [avatarColor, setAvatarColor] = useState('#0d9488')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSubmitting(true)
    try {
      if (tab === 'signin') {
        await signInWithEmail(email.trim(), password)
      } else {
        if (!displayName.trim()) {
          setError('Please enter your display name.')
          return
        }
        const res = await signUpWithEmail({
          email: email.trim(),
          password,
          displayName: displayName.trim(),
          avatarEmoji,
          avatarColor,
        })
        if (res.needsEmailConfirm) {
          setNotice('Account created! Check your email to confirm, then sign in.')
          setTab('signin')
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md space-y-5">
        {/* Brand Hero */}
        <div className="flex flex-col items-center text-center">
          <img
            src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
            alt={APP_CONFIG.name}
            className="h-16 w-16 rounded-2xl shadow-md"
          />
          <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
            {APP_CONFIG.name}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            {APP_CONFIG.tagline} — shared life-area challenges &amp; monthly calendars.
          </p>
        </div>

        {/* 1-Tap Demo Mode Card */}
        <div className="app-card border-teal-200/80 bg-gradient-to-br from-teal-50/90 to-white p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xs">
              <Sparkles className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Explore Immediately in Demo Mode
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                Test the shared calendars, Life Area filters, Instagram-style comments, and podium locally on your device — no account needed.
              </p>
              <button
                type="button"
                id="btn-enter-demo"
                onClick={() => void enterDemoMode()}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-teal-600 px-4 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-teal-700 active:scale-[0.98]"
              >
                <span>Try Demo Mode (Local)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Supabase Auth Card */}
        <div className="app-card p-5">
          <div className="mb-4 flex rounded-2xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setTab('signin')
                setError(null)
              }}
              className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                tab === 'signin' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('signup')
                setError(null)
              }}
              className={`flex-1 rounded-xl py-2 text-xs font-bold transition ${
                tab === 'signup' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
              }`}
            >
              Create Account
            </button>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-4 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
              <strong className="text-slate-800">Live sync not connected yet:</strong> Add{' '}
              <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px]">VITE_SUPABASE_URL</code>{' '}
              and{' '}
              <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px]">VITE_SUPABASE_ANON_KEY</code>{' '}
              (see <code className="font-semibold">SETUP_GUIDE.md</code>) to enable real multi-user accounts.
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
            {tab === 'signup' && (
              <>
                <div>
                  <label
                    htmlFor="auth-display-name"
                    className="mb-1 block text-xs font-bold text-slate-600"
                  >
                    Display Name
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="auth-display-name"
                      type="text"
                      required
                      maxLength={32}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="How friends see you on the calendar"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* Tiny calendar icon picker */}
                <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">Your Calendar Icon</span>
                    <AvatarBadge
                      profile={{
                        display_name: displayName || 'You',
                        avatar_emoji: avatarEmoji,
                        avatar_color: avatarColor,
                      }}
                      size="sm"
                      ring
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {AVATAR_EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setAvatarEmoji(em)}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl text-base transition ${
                          avatarEmoji === em
                            ? 'bg-slate-900 shadow-xs ring-2 ring-teal-500'
                            : 'bg-white hover:bg-slate-100'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Color ${c}`}
                        onClick={() => setAvatarColor(c)}
                        style={{ backgroundColor: c }}
                        className={`h-6 w-6 rounded-full transition ${
                          avatarColor === c ? 'scale-110 ring-2 ring-slate-900 ring-offset-2' : ''
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1 block text-xs font-bold text-slate-600">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1 block text-xs font-bold text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}
            {notice && (
              <p className="flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {notice}
              </p>
            )}

            <button
              type="submit"
              id="btn-auth-submit"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {submitting
                ? 'Please wait...'
                : tab === 'signin'
                  ? 'Sign In with Email'
                  : 'Create Free Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
