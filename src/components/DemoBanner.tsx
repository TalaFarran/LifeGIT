import { RotateCcw, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { resetDemoState } from '../lib/demoStore'

interface DemoBannerProps {
  onSimulateFriend?: () => void
  onReset?: () => void
}

export function DemoBanner({ onSimulateFriend, onReset }: DemoBannerProps) {
  const { mode } = useAuth()
  if (mode !== 'demo') return null

  const handleReset = () => {
    resetDemoState()
    onReset?.()
  }

  return (
    <div className="border-b border-amber-200/80 bg-amber-50/90 px-3 py-2 text-xs text-amber-950">
      <div className="mx-auto flex max-w-md items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 whitespace-nowrap font-semibold">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-amber-500" />
          <span>Demo Mode</span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {onSimulateFriend && (
            <button
              type="button"
              id="btn-simulate-friend"
              onClick={onSimulateFriend}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-amber-700 active:scale-95"
            >
              <Sparkles className="h-3 w-3" />
              Simulate Friend
            </button>
          )}
          <button
            type="button"
            id="btn-reset-demo"
            onClick={handleReset}
            title="Reset sample data"
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>
      </div>
    </div>
  )
}
