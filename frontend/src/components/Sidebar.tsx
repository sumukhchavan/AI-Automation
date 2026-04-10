import { motion } from 'framer-motion'
import { MapPin, Sprout, Droplets, Target, Calendar, User } from 'lucide-react'
import type { FarmPlan } from '../types'

const MODE_INFO = {
  optimistic:        { label: 'Optimistic', color: 'text-earth-300', bg: 'bg-earth-900/40 border-earth-700/40', emoji: '🚀' },
  conservative:      { label: 'Conservative', color: 'text-sky-300', bg: 'bg-sky-900/40 border-sky-700/40', emoji: '🛡️' },
  climate_resilient: { label: 'Climate-Resilient', color: 'text-forest-300', bg: 'bg-forest-900/40 border-forest-700/40', emoji: '🌿' },
}

const CROP_EMOJI: Record<string, string> = {
  ragi: '🌾', maize: '🌽', tomato: '🍅', soybean: '🫘', sunflower: '🌻',
}

interface Props { plan: FarmPlan }

export default function Sidebar({ plan }: Props) {
  const m = MODE_INFO[plan.profile.mode] ?? MODE_INFO.climate_resilient
  const crops = plan.profile.crops_preference?.length
    ? plan.profile.crops_preference
    : ['ragi', 'maize', 'soybean']

  // Count subtasks by status
  const statusCounts = plan.subtasks.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <aside className="w-72 flex-shrink-0 flex flex-col gap-4">

      {/* ── Farm Profile ──────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="glass-card p-5"
      >
        {/* Farm name + location */}
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-forest-500/20 border border-forest-500/30
                          flex items-center justify-center flex-shrink-0">
            <Sprout className="w-5 h-5 text-forest-400" />
          </div>
          <div>
            <h2 className="font-semibold text-white text-sm leading-tight">
              {plan.profile.name}
            </h2>
            <div className="flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-forest-500" />
              <span className="text-forest-400 text-xs">{plan.profile.location}</span>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {[
            { icon: '📐', label: 'Farm Size', value: `${plan.profile.size_acres} acres` },
            { icon: '🪨', label: 'Soil Type', value: plan.profile.soil_type },
            { icon: '📅', label: 'Season', value: plan.profile.season },
            { icon: '📍', label: 'Coords',  value: `${plan.profile.lat.toFixed(2)}, ${plan.profile.lng.toFixed(2)}` },
          ].map(row => (
            <div key={row.label} className="bg-forest-900/40 rounded-xl p-2.5">
              <span className="text-sm">{row.icon}</span>
              <p className="text-forest-600 text-xs mt-0.5">{row.label}</p>
              <p className="text-forest-200 text-xs font-medium">{row.value}</p>
            </div>
          ))}
        </div>

        {/* Mode badge */}
        <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${m.bg}`}>
          <span>{m.emoji}</span>
          <span className={m.color}>{m.label} Mode</span>
        </div>
      </motion.div>

      {/* ── Goal ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-4"
      >
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-3.5 h-3.5 text-earth-400" />
          <p className="text-forest-500 text-xs font-medium uppercase tracking-wider">Season Goal</p>
        </div>
        <p className="text-forest-200 text-sm leading-relaxed">
          "{plan.profile.goal}"
        </p>
      </motion.div>

      {/* ── Crop Mix ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.15 }}
        className="glass-card p-4"
      >
        <p className="text-forest-500 text-xs font-medium uppercase tracking-wider mb-3">
          Recommended Crop Mix
        </p>
        <div className="space-y-2">
          {crops.map((crop, i) => {
            const pcts = [50, 30, 20]
            const pct = pcts[i] ?? 15
            return (
              <div key={crop} className="flex items-center gap-2">
                <span className="text-base w-6">{CROP_EMOJI[crop] ?? '🌱'}</span>
                <span className="text-forest-300 text-sm capitalize flex-1">{crop}</span>
                <span className="text-forest-500 text-xs">{pct}%</span>
                <div className="w-16 h-1.5 bg-forest-900 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
                    className="h-full bg-forest-500 rounded-full"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </motion.div>

      {/* ── Task Progress ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-4"
      >
        <p className="text-forest-500 text-xs font-medium uppercase tracking-wider mb-3">
          Task Status · {plan.subtasks.length} tasks
        </p>
        <div className="space-y-1.5">
          {[
            { key: 'completed',   label: 'Completed',   color: 'bg-forest-500' },
            { key: 'in_progress', label: 'In Progress', color: 'bg-earth-500' },
            { key: 'replanned',   label: 'Replanned',   color: 'bg-violet-500' },
            { key: 'pending',     label: 'Pending',     color: 'bg-forest-800' },
            { key: 'blocked',     label: 'Blocked',     color: 'bg-red-600' },
          ].map(row => (
            <div key={row.key} className="flex items-center gap-2 text-sm">
              <span className={`w-2.5 h-2.5 rounded-full ${row.color}`} />
              <span className="text-forest-400 flex-1">{row.label}</span>
              <span className="text-white font-medium">{statusCounts[row.key] ?? 0}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* ── Confidence ring summary ───────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.25 }}
        className="glass-card p-4 text-center"
      >
        <p className="text-forest-500 text-xs font-medium uppercase tracking-wider mb-3">
          Overall Confidence
        </p>
        <div className="relative w-24 h-24 mx-auto">
          <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#162b1c" strokeWidth="10" />
            <motion.circle
              cx="50" cy="50" r="40" fill="none"
              stroke={plan.overall_confidence > 75 ? '#4da668' : plan.overall_confidence > 50 ? '#d4a853' : '#ef4444'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 40}`}
              initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
              animate={{
                strokeDashoffset: 2 * Math.PI * 40 * (1 - plan.overall_confidence / 100)
              }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-white">{plan.overall_confidence.toFixed(0)}%</span>
          </div>
        </div>
        <p className="text-forest-400 text-xs mt-2">
          {plan.overall_confidence > 80 ? '✅ High confidence' :
           plan.overall_confidence > 60 ? '⚠️ Moderate confidence' : '🔴 Low confidence'}
        </p>
        {plan.adaptations.length > 0 && (
          <p className="text-forest-600 text-xs mt-1">
            Adapted {plan.adaptations.length}× this season
          </p>
        )}
      </motion.div>
    </aside>
  )
}
