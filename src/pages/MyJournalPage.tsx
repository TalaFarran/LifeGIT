import { BookHeart, Lock, Sparkles, Star } from 'lucide-react'
import { DemoBanner } from '../components/DemoBanner'
import { APP_CONFIG } from '../config/app'

const PREVIEW_AREAS = [
  { name: 'Health', subtitle: 'Mental & Physical', icon: '💚', color: '#10b981', sample: '30-min walk (auto-synced from Fold 1!)' },
  { name: 'Growth', subtitle: 'Personal & Career', icon: '🌱', color: '#6366f1', sample: 'Read 20 mins (auto-synced from Fold 1!)' },
  { name: 'Social', subtitle: 'Friends & Family', icon: '🤝', color: '#f43f5e', sample: 'Called mom after dinner' },
  { name: 'Chores', subtitle: 'Home & Life Admin', icon: '🧹', color: '#f59e0b', sample: '15-min kitchen reset' },
]

export function MyJournalPage() {
  return (
    <div className="min-h-screen pb-24">
      <DemoBanner />

      <div className="mx-auto max-w-md px-4 pt-5">
        <header className="mb-4">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-bold text-indigo-700">
            <Sparkles className="h-3 w-3" />
            <span>Fold 2 — Coming in Phase 2</span>
          </div>
          <h1 className="font-display mt-2 text-xl font-extrabold text-slate-900">
            {APP_CONFIG.journalTabName}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Your private daily &amp; weekly life calendar — visible only to you, using the same Life Areas as your challenges.
          </p>
        </header>

        {/* Zero Double-Logging Highlight */}
        <div className="app-card mb-4 border-teal-200/70 bg-teal-50/60 p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-teal-600 text-white">
              <BookHeart className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-teal-950">
                Log Once, Count Everywhere
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-teal-900/80">
                Any communal challenge you check off in <strong>My Challenges</strong> automatically credits that Life Area here — no double-logging needed.
              </p>
            </div>
          </div>
        </div>

        {/* Preview of Anti-Clutter Personal Day Card */}
        <div className="app-card mb-4 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                Preview • Private Daily Check-In
              </p>
              <h2 className="font-display text-base font-bold text-slate-900">
                Today&apos;s Life Areas
              </h2>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" /> 4.5 / 5
            </span>
          </div>

          <ul className="space-y-2">
            {PREVIEW_AREAS.map((area) => (
              <li
                key={area.name}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/70 px-3 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    style={{ backgroundColor: `${area.color}20` }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-base"
                  >
                    {area.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900">{area.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{area.sample}</p>
                  </div>
                </div>
                <span
                  style={{ backgroundColor: area.color }}
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  aria-hidden="true"
                />
              </li>
            ))}
          </ul>

          {/* Private Notes-to-Self Preview */}
          <div className="mt-4 border-t border-slate-100 pt-3.5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                <Lock className="h-3.5 w-3.5 text-slate-400" />
                Private Notes to Myself
              </span>
              <span className="text-[11px] text-slate-400">Only you can see this</span>
            </div>
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-3 text-xs italic text-slate-500">
              &ldquo;Great balance today — hit Health &amp; Growth early and finally caught up with family tonight. Aiming for 1 more social hangout this weekend.&rdquo;
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
