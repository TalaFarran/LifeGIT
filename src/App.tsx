import { useEffect } from 'react'
import { HashRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { BottomNav } from './components/BottomNav'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AuthPage } from './pages/AuthPage'
import { ChallengeDetailPage } from './pages/ChallengeDetailPage'
import { DiscoverPage } from './pages/DiscoverPage'
import { consumePendingJoinCode, JoinPage } from './pages/JoinPage'
import { MyChallengesPage } from './pages/MyChallengesPage'
import { MyJournalPage } from './pages/MyJournalPage'
import { ProfilePage } from './pages/ProfilePage'

function AppRoutes() {
  const { mode, user, loading } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && mode && user) {
      const pendingCode = consumePendingJoinCode()
      if (pendingCode) {
        navigate(`/join/${pendingCode}`, { replace: true })
      }
    }
  }, [loading, mode, navigate, user])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <img
            src={`${import.meta.env.BASE_URL}pwa-192x192.png`}
            alt="Life Git"
            className="h-12 w-12 animate-pulse rounded-2xl"
          />
          <p className="text-xs font-semibold text-slate-500">Loading Life Git...</p>
        </div>
      </div>
    )
  }

  const isAuthenticated = Boolean(mode && user)
  const showBottomNav =
    isAuthenticated &&
    !location.pathname.startsWith('/auth') &&
    !location.pathname.startsWith('/join/')

  return (
    <>
      <Routes>
        <Route path="/join/:code" element={<JoinPage />} />
        <Route
          path="/auth"
          element={isAuthenticated ? <Navigate to="/" replace /> : <AuthPage />}
        />
        <Route
          path="/"
          element={isAuthenticated ? <MyChallengesPage /> : <AuthPage />}
        />
        <Route
          path="/discover"
          element={isAuthenticated ? <DiscoverPage /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/journal"
          element={isAuthenticated ? <MyJournalPage /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/profile"
          element={isAuthenticated ? <ProfilePage /> : <Navigate to="/auth" replace />}
        />
        <Route
          path="/challenge/:id"
          element={isAuthenticated ? <ChallengeDetailPage /> : <Navigate to="/auth" replace />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showBottomNav && <BottomNav />}
    </>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </HashRouter>
  )
}
