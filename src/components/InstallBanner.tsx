import { Download, X } from 'lucide-react'
import { APP_CONFIG } from '../config/app'
import { usePwaInstall } from '../hooks/usePwaInstall'

export function InstallBanner() {
  const { canInstall, triggerInstall, dismiss } = usePwaInstall()
  if (!canInstall) return null

  return (
    <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/90 px-3.5 py-2.5 text-sm text-teal-950">
      <button
        type="button"
        id="btn-install-pwa"
        onClick={() => void triggerInstall()}
        className="flex flex-1 items-center gap-2.5 text-left font-medium"
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
          <Download className="h-4 w-4" />
        </span>
        <span>
          <strong className="block text-xs font-bold text-teal-900">
            Install {APP_CONFIG.name} on Android
          </strong>
          <span className="text-xs text-teal-800/80">
            Add to your Home Screen for full-screen access
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-label="Dismiss install banner"
        onClick={dismiss}
        className="rounded-lg p-1 text-teal-700 hover:bg-teal-100"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
