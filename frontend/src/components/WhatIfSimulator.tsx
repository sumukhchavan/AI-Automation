import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, AlertTriangle, TrendingDown, CloudRain, Bug, Sun, TrendingUp, Loader2 } from 'lucide-react'
import { usePlanStore } from '../store/planStore'
import type { EventType } from '../types'

const SCENARIOS: {
  id: EventType
  label: string
  icon: string
  desc: string
  color: string
  border: string
  defaultSeverity: number
}[] = [
  {
    id: 'drought',
    label: 'Drought',
    icon: '🌵',
    desc: 'Prolonged dry spell — forces crop switch & water rationing',
    color: 'bg-orange-900/40',
    border: 'border-orange-700/50',
    defaultSeverity: 0.7,
  },
  {
    id: 'cyclone',
    label: 'Cyclone',
    icon: '🌀',
    desc: 'Severe storm — emergency harvest, insurance triggered',
    color: 'bg-purple-900/40',
    border: 'border-purple-700/50',
    defaultSeverity: 0.9,
  },
  {
    id: 'price_crash',
    label: 'Price Crash',
    icon: '📉',
    desc: 'Mandi glut — sale deferred, FPO channel activated',
    color: 'bg-red-900/40',
    border: 'border-red-700/50',
    defaultSeverity: 0.6,
  },
  {
    id: 'heavy_rain',
    label: 'Heavy Rain',
    icon: '🌧️',
    desc: 'Flooding risk — drainage & fungicide protocol',
    color: 'bg-sky-900/40',
    border: 'border-sky-700/50',
    defaultSeverity: 0.75,
  },
  {
    id: 'pest_outbreak',
    label: 'Pest Outbreak',
    icon: '🐛',
    desc: 'Fall armyworm / stem borer — emergency spray',
    color: 'bg-yellow-900/40',
    border: 'border-yellow-700/50',
    defaultSeverity: 0.65,
  },
  {
    id: 'good_rain',
    label: 'Good Rain',
    icon: '🌦️',
    desc: 'Optimal monsoon — yield upgraded, irrigation deferred',
    color: 'bg-forest-900/40',
    border: 'border-forest-700/50',
    defaultSeverity: 0.8,
  },
  {
    id: 'price_surge',
    label: 'Price Surge',
    icon: '📈',
    desc: 'Mandi demand spike — advance harvest, premium buyer',
    color: 'bg-forest-900/40',
    border: 'border-forest-700/50',
    defaultSeverity: 0.7,
  },
]

interface Props {
  mode: 'adapt' | 'simulate'  // adapt = saves to DB, simulate = preview only
}

export default function WhatIfSimulator({ mode }: Props) {
  const { plan, adaptPlan, simulatePlan, simulatedPlan, clearSimulation, isAdapting, isSimulating } = usePlanStore()
  const [selected, setSelected] = useState<EventType | null>(null)
  const [severity, setSeverity] = useState(0.7)
  const [day, setDay] = useState(20)
  const [result, setResult] = useState<'success' | 'error' | null>(null)

  const isBusy = isAdapting || isSimulating
  const selectedScenario = SCENARIOS.find(s => s.id === selected)

  const handleRun = async () => {
    if (!plan || !selected) return
    setResult(null)
    try {
      if (mode === 'adapt') {
        await adaptPlan({ plan_id: plan.id, event_type: selected, severity, day })
      } else {
        await simulatePlan({ plan_id: plan.id, scenario: selected, severity, day })
      }
      setResult('success')
    } catch {
      setResult('error')
    }
  }

  return (
    <div className="glass-card h-full flex flex-col">
      <div className="px-5 pt-4 pb-3 border-b border-forest-800/60">
        <h3 className="font-semibold text-white text-sm">
          {mode === 'adapt' ? '⚡ Event Trigger' : '🔮 What-If Simulator'}
        </h3>
        <p className="text-forest-500 text-xs mt-0.5">
          {mode === 'adapt'
            ? 'Apply event to live plan — AI replans and saves'
            : 'Preview impact without saving to live plan'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Scenario grid */}
        <div className="grid grid-cols-2 gap-2">
          {SCENARIOS.map(s => (
            <button
              key={s.id}
              onClick={() => { setSelected(s.id); setSeverity(s.defaultSeverity) }}
              className={`p-3 rounded-xl border text-left transition-all duration-200
                ${selected === s.id
                  ? `${s.color} ${s.border} ring-1 ring-offset-0 ring-forest-400/30 scale-[1.02]`
                  : 'bg-forest-950/50 border-forest-800/50 hover:border-forest-600/50'
                }`}
            >
              <span className="text-xl block mb-1">{s.icon}</span>
              <p className="text-white text-xs font-semibold">{s.label}</p>
              <p className="text-forest-500 text-xs mt-0.5 leading-tight hidden sm:block">
                {s.desc.slice(0, 45)}…
              </p>
            </button>
          ))}
        </div>

        {/* Config (only when one selected) */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-3 overflow-hidden"
            >
              {selectedScenario && (
                <div className={`rounded-xl border p-3 text-xs ${selectedScenario.color} ${selectedScenario.border}`}>
                  <p className="text-white font-medium mb-0.5">{selectedScenario.icon} {selectedScenario.label}</p>
                  <p className="text-forest-300">{selectedScenario.desc}</p>
                </div>
              )}

              {/* Severity */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-forest-400 text-xs font-medium">Severity</label>
                  <span className="text-white text-xs font-semibold">{Math.round(severity * 100)}%</span>
                </div>
                <input
                  type="range" min={10} max={100} step={5}
                  value={Math.round(severity * 100)}
                  onChange={e => setSeverity(parseInt(e.target.value) / 100)}
                  className="w-full h-2 rounded-full accent-forest-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-forest-700 mt-0.5">
                  <span>Mild</span><span>Moderate</span><span>Severe</span>
                </div>
              </div>

              {/* Day */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-forest-400 text-xs font-medium">Trigger on Day</label>
                  <span className="text-white text-xs font-semibold">Day {day}</span>
                </div>
                <input
                  type="range" min={1} max={85} step={1}
                  value={day}
                  onChange={e => setDay(parseInt(e.target.value))}
                  className="w-full h-2 rounded-full accent-earth-500 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-forest-700 mt-0.5">
                  <span>June (D1)</span><span>August (D45)</span><span>Nov (D85)</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleRun}
                  disabled={isBusy || !plan}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl
                              text-sm font-semibold transition-all duration-200
                              ${mode === 'adapt'
                                ? 'bg-earth-600 hover:bg-earth-500 text-white disabled:opacity-50'
                                : 'bg-forest-600 hover:bg-forest-500 text-white disabled:opacity-50'
                              }`}
                >
                  {isBusy
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Running…</>
                    : mode === 'adapt'
                      ? <><Zap className="w-4 h-4" /> Apply Event</>
                      : <><AlertTriangle className="w-4 h-4" /> Simulate</>
                  }
                </button>
                {mode === 'simulate' && simulatedPlan && (
                  <button
                    onClick={clearSimulation}
                    className="px-3 py-2.5 rounded-xl border border-forest-700 text-forest-400
                               text-sm hover:bg-forest-800/40 transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Result flash */}
              <AnimatePresence>
                {result === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-forest-900/50 border border-forest-600/50 rounded-xl p-3 text-center"
                  >
                    <p className="text-forest-300 text-xs">
                      {mode === 'adapt'
                        ? '✅ Plan updated! Check Adaptation Log & Gantt for changes.'
                        : '🔮 Simulation complete! Check the updated forecast & Gantt.'}
                    </p>
                  </motion.div>
                )}
                {result === 'error' && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-red-900/30 border border-red-700/40 rounded-xl p-3"
                  >
                    <p className="text-red-300 text-xs text-center">
                      ❌ Error running scenario. Is the backend running?
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Simulated plan preview bar */}
        {mode === 'simulate' && simulatedPlan && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-violet-900/20 border border-violet-700/40 rounded-xl p-4"
          >
            <p className="text-violet-300 text-xs font-semibold mb-2">
              🔮 Simulated Outcome (not saved)
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-forest-500">Profit</p>
                <p className="text-white font-semibold">
                  ₹{simulatedPlan.projected_profit.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-forest-500">Confidence</p>
                <p className="text-white font-semibold">
                  {simulatedPlan.overall_confidence.toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-forest-500">Water Savings</p>
                <p className="text-sky-300 font-semibold">
                  {simulatedPlan.water_savings_pct.toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-forest-500">New Subtasks</p>
                <p className="text-earth-300 font-semibold">
                  {simulatedPlan.subtasks.length - (usePlanStore.getState().plan?.subtasks.length ?? 0)}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
