import { motion } from 'framer-motion'
import type { Subtask } from '../types'

const STATUS_STYLES: Record<string, string> = {
  pending:     'bg-forest-900 border-forest-700/60 text-forest-400',
  in_progress: 'bg-earth-900/60 border-earth-700/60 text-earth-300',
  completed:   'bg-forest-900/60 border-forest-700/40 text-forest-500',
  replanned:   'bg-violet-900/40 border-violet-700/60 text-violet-300',
  blocked:     'bg-red-900/30 border-red-700/50 text-red-400',
}

const CATEGORY_COLORS: Record<string, string> = {
  soil:    '#b45309',
  crop:    '#15803d',
  water:   '#0369a1',
  pest:    '#b91c1c',
  market:  '#7c3aed',
  input:   '#a16207',
  harvest: '#0f766e',
}

const STATUS_ICONS: Record<string, string> = {
  pending:     '⏳',
  in_progress: '🔄',
  completed:   '✅',
  replanned:   '🔀',
  blocked:     '🚫',
}

interface Props { subtasks: Subtask[] }

function ConfidenceRing({ pct, color }: { pct: number; color: string }) {
  const r = 14
  const c = 2 * Math.PI * r
  return (
    <svg width="36" height="36" viewBox="0 0 36 36">
      <circle cx="18" cy="18" r={r} fill="none" stroke="#162b1c" strokeWidth="4" />
      <motion.circle
        cx="18" cy="18" r={r} fill="none"
        stroke={color} strokeWidth="4" strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: c * (1 - pct / 100) }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        style={{ transformOrigin: '18px 18px', rotate: '-90deg' }}
      />
      <text x="18" y="22" textAnchor="middle" fill="white" fontSize="8" fontWeight="700">
        {pct.toFixed(0)}
      </text>
    </svg>
  )
}

export default function SubtaskProgress({ subtasks }: Props) {
  return (
    <div className="glass-card">
      <div className="px-5 pt-4 pb-2 border-b border-forest-800/60">
        <h3 className="font-semibold text-white text-sm">Subtask Progress</h3>
        <p className="text-forest-500 text-xs mt-0.5">
          {subtasks.length} tasks · confidence scores per subtask
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-forest-800/60">
              {['Task', 'Category', 'Days', 'Status', 'Confidence', 'Dept.'].map(h => (
                <th key={h} className="px-4 py-2.5 text-left text-forest-600 font-medium uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {subtasks.map((s, i) => {
              const statusStyle = STATUS_STYLES[s.status] ?? STATUS_STYLES.pending
              const catColor = CATEGORY_COLORS[s.category] ?? '#4da668'
              return (
                <motion.tr
                  key={s.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`border-b border-forest-900/40 hover:bg-forest-900/30 transition-colors
                    ${i % 2 === 0 ? 'bg-transparent' : 'bg-forest-950/20'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ background: catColor }}
                      />
                      <span className="text-forest-200 font-medium">
                        {s.name.length > 28 ? s.name.slice(0, 27) + '…' : s.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                      style={{ background: catColor + '22', color: catColor, border: `1px solid ${catColor}44` }}
                    >
                      {s.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-forest-400">
                    D{s.day_start}–{s.day_end}
                    <span className="text-forest-700 ml-1">({s.day_end - s.day_start + 1}d)</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full border capitalize flex items-center gap-1 w-fit ${statusStyle}`}>
                      <span>{STATUS_ICONS[s.status]}</span>
                      <span>{s.status.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <ConfidenceRing
                        pct={s.confidence}
                        color={s.confidence > 80 ? '#4da668' : s.confidence > 60 ? '#d4a853' : '#ef4444'}
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 text-forest-600">
                    {s.dependencies.length > 0
                      ? s.dependencies.join(', ').slice(0, 20)
                      : '—'}
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
