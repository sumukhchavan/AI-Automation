import { motion, AnimatePresence } from 'framer-motion'
import { Sprout, Loader2, CheckCircle2 } from 'lucide-react'

const STEPS = [
  { icon: '🌱', label: 'Analysing soil & location data...' },
  { icon: '🌾', label: 'Selecting optimal crop mix...' },
  { icon: '📅', label: 'Building 90-day Kharif schedule...' },
  { icon: '🔮', label: 'Forecasting profit & yield curves...' },
]

interface Props {
  currentStep: number   // 0-4  (4 = done)
  visible: boolean
}

export default function LoadingOverlay({ currentStep, visible }: Props) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(10, 20, 12, 0.92)', backdropFilter: 'blur(8px)' }}
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="glass-card p-10 max-w-md w-full mx-4 text-center"
          >
            {/* Spinning logo */}
            <div className="relative w-20 h-20 mx-auto mb-6">
              <div className="absolute inset-0 rounded-full border-2 border-forest-700" />
              <div
                className="absolute inset-0 rounded-full border-2 border-transparent border-t-forest-400 spin-slow"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sprout className="w-8 h-8 text-forest-400" />
              </div>
            </div>

            <h2 className="font-display text-2xl font-bold text-white mb-1">
              AgriForge AI
            </h2>
            <p className="text-forest-300 text-sm mb-8">
              Decomposing your farm goal into an autonomous 90-day plan…
            </p>

            {/* Step list */}
            <div className="space-y-3 text-left">
              {STEPS.map((step, i) => {
                const done = i < currentStep
                const active = i === currentStep
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: active || done ? 1 : 0.35, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-forest-400" />
                      ) : active ? (
                        <Loader2 className="w-5 h-5 text-earth-400 animate-spin" />
                      ) : (
                        <span className="text-lg">{step.icon}</span>
                      )}
                    </div>
                    <span
                      className={`text-sm ${
                        done ? 'text-forest-300 line-through opacity-60' :
                        active ? 'text-white font-medium' : 'text-forest-600'
                      }`}
                    >
                      {step.label}
                    </span>
                  </motion.div>
                )
              })}
            </div>

            {/* Progress bar */}
            <div className="mt-8 h-1.5 bg-forest-900 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-forest-500 to-earth-400 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${Math.min(100, (currentStep / STEPS.length) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-forest-500 text-xs mt-2">
              {Math.min(100, Math.round((currentStep / STEPS.length) * 100))}% complete
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
