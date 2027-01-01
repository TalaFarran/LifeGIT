import { KeyRound, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'

interface JoinCodeModalProps {
  onJoin: (code: string) => Promise<void>
  onClose: () => void
}

export function JoinCodeModal({ onJoin, onClose }: JoinCodeModalProps) {
  const { mode } = useAuth()
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    setError(null)
    setSubmitting(true)
    try {
      await onJoin(code.trim().toUpperCase())
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid invite code.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Join Challenge with Invite Code"
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 text-slate-800">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-extrabold text-slate-900">
                Join Private Challenge
              </h2>
              <p className="text-xs text-slate-500">Enter the 6-character code from your friend</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close join modal"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
          <input
            id="input-invite-code"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={10}
            placeholder="e.g. FAM123"
            autoFocus
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.2em] text-slate-900 uppercase focus:border-teal-500 focus:bg-white focus:outline-none"
          />

          {mode === 'demo' && (
            <p className="text-center text-xs text-slate-500">
              Demo tip: try <button type="button" onClick={() => setCode('TIDY15')} className="font-mono font-bold text-teal-700 underline">TIDY15</button> or <button type="button" onClick={() => setCode('SLEEP8')} className="font-mono font-bold text-teal-700 underline">SLEEP8</button>
            </p>
          )}

          {error && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            id="btn-submit-join-code"
            disabled={!code.trim() || submitting}
            className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-40"
          >
            {submitting ? 'Joining...' : 'Join Challenge'}
          </button>
        </form>
      </div>
    </div>
  )
}
