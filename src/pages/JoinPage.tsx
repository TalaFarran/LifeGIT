import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { joinChallengeByCode } from '../services/dataService'

const PENDING_CODE_KEY = 'life_git_pending_join_code'

export function JoinPage() {
  const { code } = useParams<{ code: string }>()
  const { mode, user, loading } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (loading || !code) return
    if (!mode || !user) {
      sessionStorage.setItem(PENDING_CODE_KEY, code.toUpperCase())
      navigate('/auth', { replace: true })
      return
    }

    let cancelled = false
    joinChallengeByCode(mode, code)
      .then((challengeId) => {
        if (!cancelled) {
          sessionStorage.removeItem(PENDING_CODE_KEY)
          navigate(`/challenge/${challengeId}`, { replace: true })
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not join this challenge.')
        }
      })

    return () => {
      cancelled = true
    }
  }, [code, loading, mode, navigate, user])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="app-card w-full max-w-sm p-6">
        {error ? (
          <>
            <h1 className="font-display text-lg font-extrabold text-slate-900">
              Invite Link Issue
            </h1>
            <p className="mt-2 text-xs text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => navigate('/', { replace: true })}
              className="mt-4 w-full rounded-2xl bg-slate-900 py-2.5 text-xs font-bold text-white"
            >
              Go to My Challenges
            </button>
          </>
        ) : (
          <>
            <h1 className="font-display text-base font-bold text-slate-900">
              Joining challenge <span className="font-mono text-teal-700">{code}</span>...
            </h1>
            <p className="mt-1 text-xs text-slate-500">Opening shared calendar</p>
          </>
        )}
      </div>
    </div>
  )
}

export function consumePendingJoinCode(): string | null {
  const code = sessionStorage.getItem(PENDING_CODE_KEY)
  if (code) sessionStorage.removeItem(PENDING_CODE_KEY)
  return code
}
