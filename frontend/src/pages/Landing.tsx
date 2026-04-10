import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Sprout, MapPin, Ruler, Leaf, Target, ChevronRight,
  CloudRain, Globe, Wheat, TrendingUp, Shield
} from 'lucide-react'
import { usePlanStore } from '../store/planStore'
import type { FarmProfile, SeasonMode } from '../types'
import LoadingOverlay from '../components/LoadingOverlay'
import Navbar from '../components/Navbar'

const DEFAULT_PROFILE: FarmProfile = {
  name: 'Ramamurthy Farm',
  size_acres: 2,
  location: 'Tumkur, Karnataka',
  lat: 13.3409,
  lng: 77.1000,
  soil_type: 'Red Laterite',
  season: 'Kharif 2026',
  goal: 'Maximize profit this Kharif season while cutting water use by 30%',
  mode: 'climate_resilient',
  crops_preference: [],
}

const MODES: { value: SeasonMode; label: string; icon: string; desc: string }[] = [
  { value: 'optimistic',        label: 'Optimistic',        icon: '🚀', desc: 'Maximum yield, high-value crops' },
  { value: 'conservative',      label: 'Conservative',      icon: '🛡️', desc: 'Lower risk, proven crop rotation' },
  { value: 'climate_resilient', label: 'Climate–Resilient', icon: '🌿', desc: 'Drought-tolerant, water-efficient' },
]

const GOAL_PRESETS = [
  'Maximize profit this Kharif season while cutting water use by 30%',
  'Grow organic Ragi and Soybean for direct market sale',
  'Reduce input costs by 25% using bio-fertilizers and IPM',
  'Export-quality Maize with premium buyer contract',
]

const STATS = [
  { label: 'Farmers Served', value: '2.3M+', icon: '👨‍🌾' },
  { label: 'Avg Profit Increase', value: '₹23K', icon: '💰' },
  { label: 'Water Saved', value: '31%', icon: '💧' },
  { label: 'Districts Covered', value: '176', icon: '📍' },
]

const FEATURES = [
  { icon: '🧠', title: 'Task Decomposition', desc: 'AI breaks your goal into 10–14 ordered subtasks with dependencies' },
  { icon: '📅', title: 'Dynamic Planning', desc: '90-day Gantt chart auto-scheduled around monsoon + market patterns' },
  { icon: '🔄', title: 'Real-time Adaptation', desc: 'Drought, cyclone, price crash → AI replans instantly with explanation' },
  { icon: '🛰️', title: 'Satellite Intelligence', desc: 'NDVI crop health index, soil moisture from simulated Sentinel-2' },
  { icon: '💹', title: 'Market Integration', desc: 'Live Agmarknet mandi prices for Tumkur APMC, eNAM portal' },
  { icon: '📱', title: 'WhatsApp Advisory', desc: 'One-click send of formatted daily advisory to any phone' },
]

export default function Landing() {
  const navigate = useNavigate()
  const { createPlan, isLoading, error } = usePlanStore()
  const [profile, setProfile] = useState<FarmProfile>(DEFAULT_PROFILE)
  const [loadStep, setLoadStep] = useState(0)
  const [showForm, setShowForm] = useState(false)

  // Animate loading steps
  useEffect(() => {
    if (!isLoading) return
    setLoadStep(0)
    const timers = [600, 1400, 2200, 2900].map((ms, i) =>
      setTimeout(() => setLoadStep(i + 1), ms)
    )
    return () => timers.forEach(clearTimeout)
  }, [isLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await createPlan(profile)
    navigate('/dashboard')
  }

  const update = (field: keyof FarmProfile, value: any) =>
    setProfile(prev => ({ ...prev, [field]: value }))

  return (
    <div className="min-h-screen bg-[#0a1409]">
      <Navbar />
      <LoadingOverlay visible={isLoading} currentStep={loadStep} />

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden hero-pattern">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#060f07] via-[#0d2011] to-[#152c1b]" />

        {/* Floating crop emoji decorations */}
        {['🌾', '🌱', '🌽', '🍅', '🌻', '🫘'].map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-2xl select-none pointer-events-none opacity-20"
            style={{
              left: `${10 + i * 15}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{ y: [0, -16, 0], rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.7 }}
          >
            {emoji}
          </motion.div>
        ))}

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="flex flex-col lg:flex-row items-center gap-16">

            {/* Left copy */}
            <div className="flex-1 text-center lg:text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest
                                 uppercase bg-forest-500/15 text-forest-400 border border-forest-500/30
                                 px-4 py-1.5 rounded-full mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-forest-400 animate-pulse" />
                  Karnataka · Kharif 2026 · AI-Powered
                </span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white
                           leading-tight mb-6"
              >
                Your Farm's
                <span className="text-transparent bg-clip-text bg-gradient-to-r
                                 from-forest-400 to-earth-400"> Autonomous</span>
                <br />AI Orchestrator
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="text-forest-200 text-lg sm:text-xl leading-relaxed mb-8 max-w-2xl"
              >
                Tell AgriForge your goal —{' '}
                <span className="text-earth-300 italic">
                  "maximize profit while cutting water use 30%"
                </span>{' '}
                — and our AI autonomously builds a 90-day Kharif plan,
                adapts to droughts & price crashes in real time, and
                sends you WhatsApp advisories.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-3 justify-center lg:justify-start mb-10"
              >
                {['100% Free APIs', 'No login required', 'Karnataka-specific data', 'Real-time Gantt'].map(tag => (
                  <span key={tag}
                    className="text-xs font-medium bg-forest-900/60 text-forest-300
                               border border-forest-700/50 px-3 py-1.5 rounded-full">
                    ✓ {tag}
                  </span>
                ))}
              </motion.div>

              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 200 }}
                onClick={() => setShowForm(true)}
                className="btn-primary text-base px-8 py-4 text-lg mr-4"
              >
                🌾 Start Planning — Free
              </motion.button>

              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.65 }}
                onClick={() => {
                  createPlan(DEFAULT_PROFILE)
                  navigate('/dashboard')
                }}
                className="btn-secondary text-sm px-6 py-4"
              >
                Load Demo Farm ↗
              </motion.button>
            </div>

            {/* Right — quick form or preview card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex-1 w-full max-w-md"
            >
              {!showForm ? (
                /* Preview card */
                <div className="glass-card p-6 glow-green">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl bg-forest-500/20 flex items-center justify-center">
                      <Sprout className="w-5 h-5 text-forest-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-sm">Ramamurthy Farm</p>
                      <p className="text-forest-400 text-xs">Tumkur, Karnataka · 2 acres</p>
                    </div>
                    <span className="ml-auto badge badge-crop">Active</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-5">
                    {[
                      { label: 'Projected Profit', value: '₹64,200', color: 'text-forest-300' },
                      { label: 'Water Savings', value: '29%', color: 'text-sky-300' },
                      { label: 'Confidence', value: '87%', color: 'text-earth-300' },
                      { label: 'Days Remaining', value: '83', color: 'text-violet-300' },
                    ].map(m => (
                      <div key={m.label} className="bg-forest-900/50 rounded-xl p-3">
                        <p className="text-forest-500 text-xs mb-1">{m.label}</p>
                        <p className={`font-bold text-lg ${m.color}`}>{m.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Mini Gantt preview */}
                  <p className="text-forest-500 text-xs mb-2 font-medium uppercase tracking-wider">90-Day Plan Preview</p>
                  <div className="space-y-1.5">
                    {[
                      { name: 'Soil Assessment',  w: '10%', color: 'bg-amber-600' },
                      { name: 'Crop Selection',   w: '20%', color: 'bg-green-600' },
                      { name: 'Water Setup',      w: '35%', color: 'bg-sky-600' },
                      { name: 'Sowing',           w: '45%', color: 'bg-green-500' },
                      { name: 'Pest Monitoring',  w: '90%', color: 'bg-red-600' },
                      { name: 'Harvest',          w: '98%', color: 'bg-teal-600' },
                    ].map((row, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-forest-500 text-xs w-28 truncate">{row.name}</span>
                        <div className="flex-1 h-3 bg-forest-900/60 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full ${row.color} rounded-full opacity-80`}
                            initial={{ width: 0 }}
                            animate={{ width: row.w }}
                            transition={{ delay: 0.8 + i * 0.1, duration: 0.8, ease: 'easeOut' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowForm(true)}
                    className="w-full mt-5 btn-primary text-sm py-2.5"
                  >
                    Customise for My Farm →
                  </button>
                </div>
              ) : (
                /* Onboarding form */
                <motion.form
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onSubmit={handleSubmit}
                  className="glass-card p-6 space-y-4"
                >
                  <h3 className="font-display font-bold text-white text-xl mb-4">
                    🌱 Setup Your Farm
                  </h3>

                  {error && (
                    <div className="bg-red-900/30 border border-red-500/40 rounded-xl p-3 text-red-300 text-sm">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="text-forest-400 text-xs font-medium mb-1 block">Farm Name</label>
                      <input
                        className="w-full bg-forest-900/60 border border-forest-700/50 rounded-xl px-4 py-2.5
                                   text-white placeholder-forest-600 text-sm focus:outline-none focus:border-forest-500
                                   focus:ring-1 focus:ring-forest-500/30"
                        value={profile.name}
                        onChange={e => update('name', e.target.value)}
                        placeholder="My Farm"
                      />
                    </div>

                    <div>
                      <label className="text-forest-400 text-xs font-medium mb-1 block">Size (acres)</label>
                      <input
                        type="number" min={0.5} max={50} step={0.5}
                        className="w-full bg-forest-900/60 border border-forest-700/50 rounded-xl px-4 py-2.5
                                   text-white text-sm focus:outline-none focus:border-forest-500"
                        value={profile.size_acres}
                        onChange={e => update('size_acres', parseFloat(e.target.value))}
                      />
                    </div>

                    <div>
                      <label className="text-forest-400 text-xs font-medium mb-1 block">Soil Type</label>
                      <select
                        className="w-full bg-forest-900/60 border border-forest-700/50 rounded-xl px-3 py-2.5
                                   text-white text-sm focus:outline-none focus:border-forest-500"
                        value={profile.soil_type}
                        onChange={e => update('soil_type', e.target.value)}
                      >
                        <option>Red Laterite</option>
                        <option>Black Cotton</option>
                        <option>Sandy Loam</option>
                        <option>Alluvial</option>
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="text-forest-400 text-xs font-medium mb-1 block">Location (village/district)</label>
                      <input
                        className="w-full bg-forest-900/60 border border-forest-700/50 rounded-xl px-4 py-2.5
                                   text-white placeholder-forest-600 text-sm focus:outline-none focus:border-forest-500"
                        value={profile.location}
                        onChange={e => update('location', e.target.value)}
                        placeholder="Tumkur, Karnataka"
                      />
                    </div>

                    <div className="col-span-2">
                      <label className="text-forest-400 text-xs font-medium mb-1 block">Season Goal</label>
                      <textarea
                        rows={2}
                        className="w-full bg-forest-900/60 border border-forest-700/50 rounded-xl px-4 py-2.5
                                   text-white placeholder-forest-600 text-sm focus:outline-none focus:border-forest-500 resize-none"
                        value={profile.goal}
                        onChange={e => update('goal', e.target.value)}
                        placeholder="Maximize profit while cutting water use by 30%"
                      />
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {GOAL_PRESETS.map(p => (
                          <button
                            key={p} type="button"
                            onClick={() => update('goal', p)}
                            className="text-xs text-forest-400 hover:text-forest-300 underline decoration-dotted"
                          >
                            {p.slice(0, 35)}…
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Mode selector */}
                  <div>
                    <label className="text-forest-400 text-xs font-medium mb-2 block">Planning Mode</label>
                    <div className="grid grid-cols-3 gap-2">
                      {MODES.map(m => (
                        <button
                          key={m.value} type="button"
                          onClick={() => update('mode', m.value)}
                          className={`p-2.5 rounded-xl border text-center transition-all text-xs
                            ${profile.mode === m.value
                              ? 'border-forest-500 bg-forest-500/20 text-white'
                              : 'border-forest-800 text-forest-500 hover:border-forest-600'
                            }`}
                        >
                          <div className="text-lg mb-0.5">{m.icon}</div>
                          <div className="font-medium">{m.label}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full btn-primary py-3 text-base disabled:opacity-50"
                  >
                    {isLoading ? '🌱 Creating your plan…' : '🚀 Generate 90-Day Plan'}
                  </button>
                </motion.form>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Stats ────────────────────────────────────────────────── */}
      <section className="border-y border-forest-900/60 bg-forest-950/40">
        <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="text-3xl mb-1">{s.icon}</div>
              <div className="font-display font-bold text-2xl text-white mb-0.5">{s.value}</div>
              <div className="text-forest-500 text-sm">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Features ─────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
            5 Modules. Complete Autonomy.
          </h2>
          <p className="text-forest-400 text-lg max-w-2xl mx-auto">
            AgriForge maps perfectly to every required module of an autonomous AI agent system.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="glass-card p-6"
            >
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-forest-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section className="max-w-3xl mx-auto px-4 pb-20 text-center">
        <div className="glass-card p-10 glow-green">
          <h2 className="font-display text-3xl font-bold text-white mb-4">
            Ready to orchestrate your farm?
          </h2>
          <p className="text-forest-300 mb-6">
            Tumkur, Karnataka · Red Laterite Soil · Kharif 2026 — demo ready in 10 seconds.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => setShowForm(true)} className="btn-primary px-8 py-3">
              🌾 Start with My Farm
            </button>
            <button
              onClick={() => { createPlan(DEFAULT_PROFILE); navigate('/dashboard') }}
              className="btn-secondary px-8 py-3"
            >
              Load Karnataka Demo →
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-forest-900/40 py-6 text-center text-forest-600 text-sm">
        AgriForge AI · Built for India's 100M+ smallholder farmers ·
        <span className="text-earth-500"> Kisan Helpline: 1800-180-1551</span>
      </footer>
    </div>
  )
}
