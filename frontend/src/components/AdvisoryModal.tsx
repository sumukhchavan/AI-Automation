import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, MessageCircle, Copy, CheckCheck, Send } from 'lucide-react'
import { farmApi } from '../lib/api'
import type { FarmPlan } from '../types'

interface Props {
  plan: FarmPlan
  onClose: () => void
}

export default function AdvisoryModal({ plan, onClose }: Props) {
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [channel, setChannel] = useState<'whatsapp' | 'sms'>('whatsapp')

  const fetchAdvisory = async () => {
    setLoading(true)
    try {
      const res = await farmApi.getAdvisory(plan.id, channel)
      setMessage(res.message)
    } catch {
      setMessage('❌ Failed to generate advisory. Check if backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const copy = async () => {
    if (!message) return
    await navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  const openWhatsApp = () => {
    if (!message) return
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(5, 12, 6, 0.85)', backdropFilter: 'blur(6px)' }}
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
          className="glass-card w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-forest-800/60">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-600/20 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white text-sm">Farm Advisory</h3>
                <p className="text-forest-500 text-xs">{plan.profile.name}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-forest-800/50 transition-colors">
              <X className="w-4 h-4 text-forest-400" />
            </button>
          </div>

          {/* Channel selector */}
          <div className="px-6 py-3 flex gap-2 border-b border-forest-800/40">
            {(['whatsapp', 'sms'] as const).map(ch => (
              <button
                key={ch}
                onClick={() => { setChannel(ch); setMessage(null) }}
                className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-colors
                  ${channel === ch
                    ? 'bg-forest-500/30 text-forest-300 border border-forest-500/50'
                    : 'text-forest-600 hover:text-forest-400'
                  }`}
              >
                {ch === 'whatsapp' ? '📱 WhatsApp' : '💬 SMS'}
              </button>
            ))}
            <button
              onClick={fetchAdvisory}
              disabled={loading}
              className="ml-auto btn-primary text-xs py-1.5 px-4"
            >
              {loading ? '⏳ Generating…' : '✨ Generate'}
            </button>
          </div>

          {/* Message area */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {!message ? (
              <div className="flex flex-col items-center justify-center h-48 text-center">
                <span className="text-4xl mb-3">📱</span>
                <p className="text-forest-400 text-sm mb-1">
                  Generate a daily farm advisory
                </p>
                <p className="text-forest-600 text-xs">
                  Includes weather, mandi prices, and AI adaptation summary
                </p>
              </div>
            ) : (
              <motion.pre
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-forest-200 text-xs leading-relaxed whitespace-pre-wrap font-mono
                           bg-forest-950/60 rounded-xl p-4 border border-forest-800/60"
              >
                {message}
              </motion.pre>
            )}
          </div>

          {/* Footer actions */}
          {message && (
            <div className="px-6 py-4 border-t border-forest-800/60 flex gap-3">
              <button
                onClick={copy}
                className="flex items-center gap-2 btn-secondary text-sm py-2 px-4"
              >
                {copied ? <CheckCheck className="w-4 h-4 text-forest-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
              <button onClick={openWhatsApp} className="flex-1 btn-primary text-sm py-2">
                <span className="flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" />
                  Send via WhatsApp
                </span>
              </button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
