import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Legend
} from 'recharts'
import type { ForecastDataPoint } from '../types'

interface Props { forecast: ForecastDataPoint[] }

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload as ForecastDataPoint
  if (!d) return null
  return (
    <div className="custom-tooltip">
      <p className="text-earth-300 font-semibold mb-2">Day {d.day}</p>
      <div className="space-y-1 text-xs">
        <div className="flex justify-between gap-4">
          <span className="text-forest-400">Profit</span>
          <span className={d.profit >= 0 ? 'text-forest-300' : 'text-red-400'}>
            {d.profit >= 0 ? '+' : ''}₹{Math.abs(d.profit).toLocaleString('en-IN')}
          </span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-forest-400">Yield</span>
          <span className="text-amber-300">{d.yield_kg.toLocaleString()} kg</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-forest-400">Water</span>
          <span className="text-sky-300">{(d.water_use_liters / 1000).toFixed(1)}k L</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-forest-400">Confidence</span>
          <span className="text-violet-300">{d.confidence.toFixed(0)}%</span>
        </div>
      </div>
    </div>
  )
}

const TABS = ['Profit', 'Yield', 'Water', 'All'] as const
type Tab = typeof TABS[number]

export default function ForecastChart({ forecast }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('Profit')

  // Sample every 3 days for smoother chart performance
  const data = forecast.filter((_, i) => i % 3 === 0)

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h3 className="font-semibold text-white text-sm">90-Day Forecast</h3>
          <p className="text-forest-500 text-xs mt-0.5">
            Profit · Yield · Water use — updates on every adaptation
          </p>
        </div>
        {/* Tab switcher */}
        <div className="flex bg-forest-950/60 rounded-xl p-1 gap-0.5">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200
                ${activeTab === tab
                  ? 'bg-forest-600 text-white'
                  : 'text-forest-500 hover:text-forest-300'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="gradProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4da668" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#4da668" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="gradYield" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d4a853" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#d4a853" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="gradWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0369a1" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#0369a1" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#162b1c" />
          <XAxis
            dataKey="day"
            tick={{ fill: '#4a6e54', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            label={{ value: 'Day', position: 'insideBottomRight', fill: '#2d5c3a', fontSize: 10, offset: -4 }}
          />
          <YAxis
            tick={{ fill: '#4a6e54', fontSize: 10 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : String(v)}
          />
          <Tooltip content={<CustomTooltip />} />

          {/* Break-even reference */}
          <ReferenceLine y={0} stroke="#2d5c3a" strokeDasharray="4 3" label={{ value: 'Break-even', fill: '#2d5c3a', fontSize: 9, position: 'insideTopLeft' }} />

          {(activeTab === 'Profit' || activeTab === 'All') && (
            <Area
              type="monotone"
              dataKey="profit"
              name="Profit (₹)"
              stroke="#4da668"
              strokeWidth={2}
              fill="url(#gradProfit)"
              dot={false}
              activeDot={{ r: 4, fill: '#4da668' }}
            />
          )}
          {(activeTab === 'Yield' || activeTab === 'All') && (
            <Area
              type="monotone"
              dataKey="yield_kg"
              name="Yield (kg)"
              stroke="#d4a853"
              strokeWidth={2}
              fill="url(#gradYield)"
              dot={false}
              activeDot={{ r: 4, fill: '#d4a853' }}
            />
          )}
          {(activeTab === 'Water' || activeTab === 'All') && (
            <Area
              type="monotone"
              dataKey="water_use_liters"
              name="Water (L)"
              stroke="#0369a1"
              strokeWidth={2}
              fill="url(#gradWater)"
              dot={false}
              activeDot={{ r: 4, fill: '#0369a1' }}
            />
          )}

          {activeTab === 'All' && <Legend wrapperStyle={{ fontSize: 11, color: '#4a6e54' }} />}
        </AreaChart>
      </ResponsiveContainer>

      {/* Mini stat row */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          {
            label: 'Break-even Day',
            value: `Day ${forecast.find(f => f.profit >= 0)?.day ?? '—'}`,
            color: 'text-forest-300'
          },
          {
            label: 'Peak Yield',
            value: `${Math.max(...forecast.map(f => f.yield_kg)).toFixed(0)} kg`,
            color: 'text-earth-300'
          },
          {
            label: 'Final Confidence',
            value: `${forecast[forecast.length - 1]?.confidence.toFixed(0) ?? '—'}%`,
            color: 'text-violet-300'
          },
        ].map(s => (
          <div key={s.label} className="bg-forest-950/40 rounded-xl p-2.5 text-center">
            <p className="text-forest-600 text-xs mb-0.5">{s.label}</p>
            <p className={`font-bold text-sm ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
