import { motion } from 'framer-motion'
import {
  CloudRain, Thermometer, Droplets, Wind, Sprout,
  TrendingUp, TrendingDown, MapPin, Sun, Leaf
} from 'lucide-react'
import type { FarmPlan, WeatherData, MarketPrice, NdviData } from '../types'

interface Props {
  plan: FarmPlan
  weather: WeatherData[]
  marketPrices: MarketPrice[]
  ndvi: NdviData | null
}

function MetricCard({
  label, value, sub, color, icon, delay = 0
}: {
  label: string
  value: string
  sub?: string
  color: string
  icon: React.ReactNode
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="metric-card"
    >
      <div className="flex items-start justify-between">
        <div className={`p-2 rounded-lg ${color} bg-opacity-20`}>
          {icon}
        </div>
        {sub && (
          <span className="text-xs text-forest-500 font-medium">{sub}</span>
        )}
      </div>
      <p className="text-forest-400 text-xs mt-2">{label}</p>
      <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
    </motion.div>
  )
}

export default function ForecastCards({ plan, weather, marketPrices, ndvi }: Props) {
  const today = weather[0]
  const profitPositive = plan.projected_profit >= 0

  return (
    <div className="space-y-4">
      {/* ── Top metrics row ─────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <MetricCard
          label="Projected Profit"
          value={`₹${Math.abs(plan.projected_profit).toLocaleString('en-IN')}`}
          sub={profitPositive ? '↑ Season' : '↓ Loss'}
          color="bg-forest-500"
          icon={<TrendingUp className="w-4 h-4 text-forest-400" />}
          delay={0}
        />
        <MetricCard
          label="Water Savings"
          value={`${plan.water_savings_pct.toFixed(0)}%`}
          sub="vs flood irrigation"
          color="bg-sky-600"
          icon={<Droplets className="w-4 h-4 text-sky-400" />}
          delay={0.08}
        />
        <MetricCard
          label="AI Confidence"
          value={`${plan.overall_confidence.toFixed(0)}%`}
          sub={`${plan.adaptations.length} adaptations`}
          color="bg-violet-600"
          icon={<Sprout className="w-4 h-4 text-violet-400" />}
          delay={0.16}
        />
        <MetricCard
          label="Days Remaining"
          value={`${Math.max(0, 90 - plan.days_elapsed)}`}
          sub={`Day ${plan.days_elapsed} of 90`}
          color="bg-earth-500"
          icon={<Sun className="w-4 h-4 text-earth-400" />}
          delay={0.24}
        />
      </div>

      {/* ── Financial breakdown ──────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="glass-card p-4"
        >
          <p className="text-forest-500 text-xs font-medium mb-3 uppercase tracking-wider">
            Financial Summary
          </p>
          <div className="space-y-2">
            {[
              { label: 'Total Inputs Cost', value: `₹${plan.total_cost.toLocaleString('en-IN')}`, color: 'text-red-400' },
              { label: 'Projected Revenue', value: `₹${plan.projected_revenue.toLocaleString('en-IN')}`, color: 'text-forest-300' },
              { label: 'Net Profit', value: `₹${plan.projected_profit.toLocaleString('en-IN')}`, color: profitPositive ? 'text-forest-400' : 'text-red-400' },
              { label: 'ROI', value: `${plan.total_cost > 0 ? ((plan.projected_profit / plan.total_cost) * 100).toFixed(0) : 0}%`, color: 'text-earth-300' },
            ].map(row => (
              <div key={row.label} className="flex justify-between items-center text-sm">
                <span className="text-forest-400">{row.label}</span>
                <span className={`font-semibold ${row.color}`}>{row.value}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Today's weather */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="glass-card p-4"
        >
          <p className="text-forest-500 text-xs font-medium mb-3 uppercase tracking-wider">
            Today's Weather · {plan.profile.location}
          </p>
          {today ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-orange-400" />
                <span className="text-forest-300 text-sm">Temp</span>
                <span className="ml-auto text-white font-semibold">{today.temp_avg_c}°C</span>
              </div>
              <div className="flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-sky-400" />
                <span className="text-forest-300 text-sm">Rainfall</span>
                <span className="ml-auto text-white font-semibold">{today.rainfall_mm} mm</span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-400" />
                <span className="text-forest-300 text-sm">Humidity</span>
                <span className="ml-auto text-white font-semibold">{today.humidity_pct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-slate-400" />
                <span className="text-forest-300 text-sm">Wind</span>
                <span className="ml-auto text-white font-semibold">{today.wind_speed_kmh} km/h</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1.5 flex-1 bg-forest-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-600 to-sky-400 rounded-full"
                    style={{ width: `${today.soil_moisture_pct}%` }}
                  />
                </div>
                <span className="text-sky-300 text-xs">{today.soil_moisture_pct}% Soil Moisture</span>
              </div>
            </div>
          ) : (
            <p className="text-forest-600 text-sm">Loading weather…</p>
          )}
        </motion.div>

        {/* NDVI card */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="glass-card p-4"
        >
          <p className="text-forest-500 text-xs font-medium mb-3 uppercase tracking-wider">
            Satellite Crop Health (NDVI)
          </p>
          {ndvi ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-forest-300 text-sm">NDVI Index</span>
                <span className="font-bold text-forest-300 text-lg">{ndvi.ndvi}</span>
              </div>
              <div className="h-3 bg-forest-900 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${ndvi.ndvi * 100}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, #b45309, #84aa77 40%, #15803d)`
                  }}
                />
              </div>
              <div className="flex justify-between text-xs text-forest-600">
                <span>Bare</span><span>Moderate</span><span>Excellent</span>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-forest-400">Category</span>
                  <span className="text-white font-medium">{ndvi.ndvi_category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-forest-400">Health Score</span>
                  <span className={`font-medium ${ndvi.crop_health_index > 60 ? 'text-forest-300' : 'text-orange-400'}`}>
                    {ndvi.crop_health_index.toFixed(0)}/100
                  </span>
                </div>
                {ndvi.stress_detected && (
                  <div className="mt-2 bg-orange-900/30 border border-orange-700/40 rounded-lg px-3 py-2">
                    <p className="text-orange-300 text-xs">
                      ⚠️ Stress detected: {ndvi.stress_type.replace('_', ' ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-forest-600 text-sm">No NDVI data yet…</p>
          )}
        </motion.div>
      </div>

      {/* ── Market prices strip ──────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="glass-card p-4"
      >
        <p className="text-forest-500 text-xs font-medium mb-3 uppercase tracking-wider">
          Live Mandi Prices · Tumkur APMC (₹/qtl)
        </p>
        <div className="flex flex-wrap gap-3">
          {marketPrices.slice(0, 6).map(m => (
            <div
              key={m.crop}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm
                ${m.below_msp
                  ? 'bg-red-900/30 border border-red-700/40'
                  : 'bg-forest-900/50 border border-forest-700/40'
                }`}
            >
              <span className="font-medium text-white">{m.crop}</span>
              <span className={m.below_msp ? 'text-red-300' : 'text-forest-300'}>
                ₹{m.price_per_qtl.toLocaleString('en-IN')}
              </span>
              <span className={m.trend === '↑' ? 'text-forest-400' : 'text-red-400'}>
                {m.trend}
              </span>
              {m.below_msp && (
                <span className="text-xs text-red-400 font-semibold">Below MSP</span>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
