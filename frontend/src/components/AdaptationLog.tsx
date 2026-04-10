import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import type { AdaptationEvent } from '../types'

const TRIGGER_CONFIG: Record<string, { icon: string; bg: string; border: string; label: string }> = {
  drought:       { icon: '🌵', bg: 'bg-orange-900/40', border: 'border-orange-700/50', label: 'Drought Alert' },
  heavy_rain:    { icon: '🌧️', bg: 'bg-sky-900/40',    border: 'border-sky-700/50',    label: 'Heavy Rain' },
  cyclone:       { icon: '🌀', bg: 'bg-purple-900/40', border: 'border-purple-700/50', label: 'Cyclone' },
  price_crash:   { icon: '📉', bg: 'bg-red-900/40',    border: 'border-red-700/50',    label: 'Price Crash' },
  pest_outbreak: { icon: '🐛', bg: 'bg-yellow-900/40', border: 'border-yellow-700/50', label: 'Pest Outbreak' },
  good_rain:     { icon: '🌦️', bg: 'bg-forest-900/40', border: 'border-forest-700/50', label: 'Good Rain' },
  price_surge:   { icon: '📈', bg: 'bg-forest-900/40', border: 'border-forest-700/50', label: 'Price Surge' },
  unknown:       { icon: '❓', bg: 'bg-forest-900/40', border: 'border-forest-700/50', label: 'Unknown' },
}

const SEVERITY_COLOR = {
  low:      'bg-forest-800 text-forest-300',
  medium:   'bg-yellow-900/60 text-yellow-300',
  high:     'bg-orange-900/60 text-orange-300',
  critical: 'bg-red-900/60 text-red-300',
}

interface Props {
  adaptations: AdaptationEvent[]
}

function timeAgo(ts: string) {
  try {
    return formatDistanceToNow(new Date(ts), { addSuffix: true })
  } catch {
    return 'just now'
  }
}

export default function AdaptationLog({ adaptations }: Props) {
  return (
    <div className="glass-card h-full flex flex-col">
      <div className="px-5 pt-4 pb-3 border-b border-forest-800/60">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-white text-sm">Adaptation Log</h3>
            <p className="text-forest-500 text-xs mt-0.5">
              AI replanning history · {adaptations.length} event{adaptations.length !== 1 ? 's' : ''}
            </p>
          </div>
          {adaptations.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-forest-500/30 text-forest-300 text-xs
                             flex items-center justify-center font-semibold">
              {adaptations.length}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {adaptations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <span className="text-4xl mb-3">✅</span>
            <p className="text-forest-400 text-sm font-medium">Plan on track</p>
            <p className="text-forest-600 text-xs mt-1">
              No adaptations yet. Use the What-If Simulator to test resilience.
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Timeline vertical line */}
            <div className="absolute left-[18px] top-0 bottom-0 w-0.5
                            bg-gradient-to-b from-forest-500 via-forest-700 to-transparent" />

            <AnimatePresence initial={false}>
              <div className="space-y-4">
                {adaptations.map((event, i) => {
                  const cfg = TRIGGER_CONFIG[event.trigger] ?? TRIGGER_CONFIG.unknown
                  const sevColor = SEVERITY_COLOR[event.severity] ?? SEVERITY_COLOR.medium
                  return (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="relative pl-10"
                    >
                      {/* Circle on timeline */}
                      <div className={`absolute left-0 w-9 h-9 rounded-xl border
                                      flex items-center justify-center text-base flex-shrink-0
                                      ${cfg.bg} ${cfg.border}`}>
                        {cfg.icon}
                      </div>

                      <div className={`rounded-xl border p-3 ${cfg.bg} ${cfg.border}`}>
                        <div className="flex items-start gap-2 mb-1.5">
                          <span className="font-semibold text-white text-xs flex-1">
                            {cfg.label}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${sevColor}`}>
                            {event.severity}
                          </span>
                        </div>

                        <p className="text-forest-200 text-xs leading-relaxed mb-2">
                          {event.description}
                        </p>

                        {/* Before / After */}
                        {(event.before_summary || event.after_summary) && (
                          <div className="grid grid-cols-2 gap-2 mb-2 text-xs">
                            {event.before_summary && (
                              <div className="bg-black/20 rounded-lg px-2 py-1.5">
                                <p className="text-forest-600 mb-0.5">Before</p>
                                <p className="text-forest-300">{event.before_summary}</p>
                              </div>
                            )}
                            {event.after_summary && (
                              <div className="bg-black/20 rounded-lg px-2 py-1.5">
                                <p className="text-forest-600 mb-0.5">After</p>
                                <p className="text-forest-300">{event.after_summary}</p>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-3 flex-wrap">
                          {/* Profit delta */}
                          {event.profit_delta !== 0 && (
                            <span className={`text-xs font-semibold ${
                              event.profit_delta > 0 ? 'text-forest-400' : 'text-red-400'
                            }`}>
                              {event.profit_delta > 0 ? '↑' : '↓'} ₹{Math.abs(event.profit_delta).toLocaleString('en-IN')} profit
                            </span>
                          )}
                          {event.water_delta_pct !== 0 && (
                            <span className="text-xs font-semibold text-sky-400">
                              💧 {event.water_delta_pct > 0 ? '+' : ''}{event.water_delta_pct.toFixed(0)}% water
                            </span>
                          )}
                          {event.affected_tasks.length > 0 && (
                            <span className="text-xs text-forest-600">
                              {event.affected_tasks.length} task{event.affected_tasks.length > 1 ? 's' : ''} updated
                            </span>
                          )}
                          <span className="ml-auto text-forest-700 text-xs">
                            {timeAgo(event.timestamp)}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}
