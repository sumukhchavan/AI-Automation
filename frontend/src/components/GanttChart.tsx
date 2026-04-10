import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import type { Subtask } from '../types'

const CATEGORY_COLORS: Record<string, { bg: string; border: string; text: string; fill: string }> = {
  soil:    { bg: 'bg-amber-700',   border: 'border-amber-600',   text: 'text-amber-300',   fill: '#b45309' },
  crop:    { bg: 'bg-green-700',   border: 'border-green-600',   text: 'text-green-300',   fill: '#15803d' },
  water:   { bg: 'bg-sky-700',     border: 'border-sky-600',     text: 'text-sky-300',     fill: '#0369a1' },
  pest:    { bg: 'bg-red-700',     border: 'border-red-600',     text: 'text-red-300',     fill: '#b91c1c' },
  market:  { bg: 'bg-violet-700',  border: 'border-violet-600',  text: 'text-violet-300',  fill: '#7c3aed' },
  input:   { bg: 'bg-yellow-700',  border: 'border-yellow-600',  text: 'text-yellow-300',  fill: '#a16207' },
  harvest: { bg: 'bg-teal-700',    border: 'border-teal-600',    text: 'text-teal-300',    fill: '#0f766e' },
}

const STATUS_OPACITY: Record<string, number> = {
  pending:     0.75,
  in_progress: 1.0,
  completed:   0.55,
  replanned:   0.9,
  blocked:     0.45,
}

const LABEL_W = 168   // px — left label column
const ROW_H   = 40    // px — row height
const HDR_H   = 48    // px — header height
const TOTAL_DAYS = 90
const WEEKS = Math.ceil(TOTAL_DAYS / 7)

interface Props {
  subtasks: Subtask[]
  currentDay?: number
}

interface Tooltip {
  subtask: Subtask
  x: number
  y: number
}

export default function GanttChart({ subtasks, currentDay = 0 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  // Compute pixel-per-day dynamically based on container
  const chartW = Math.max(600, TOTAL_DAYS * 8)  // 8px/day minimum
  const dayW = chartW / TOTAL_DAYS

  const totalH = HDR_H + subtasks.length * ROW_H + 8

  const dayX = (day: number) => (day - 1) * dayW
  const barX = (s: Subtask) => dayX(s.day_start)
  const barW = (s: Subtask) => Math.max(4, (s.day_end - s.day_start + 1) * dayW)

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-4 pb-2">
        <div>
          <h3 className="font-semibold text-white text-sm">90-Day Execution Plan</h3>
          <p className="text-forest-500 text-xs mt-0.5">Kharif 2026 · Dependency-aware schedule</p>
        </div>
        {/* Legend */}
        <div className="hidden sm:flex flex-wrap gap-x-4 gap-y-1">
          {Object.entries(CATEGORY_COLORS).map(([cat, c]) => (
            <div key={cat} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: c.fill }} />
              <span className="text-forest-500 text-xs capitalize">{cat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scrollable chart area */}
      <div
        ref={containerRef}
        className="overflow-x-auto pb-3 px-2 relative"
        style={{ cursor: 'default' }}
      >
        <svg
          width={LABEL_W + chartW}
          height={totalH}
          style={{ display: 'block', fontFamily: 'Inter, sans-serif' }}
        >
          {/* ── Week/month column header ─────────────────────────── */}
          <rect x={0} y={0} width={LABEL_W + chartW} height={HDR_H}
            fill="#0d2011" />
          <rect x={LABEL_W} y={0} width={chartW} height={HDR_H}
            fill="#0d2011" />

          {/* Week labels */}
          {Array.from({ length: WEEKS }, (_, w) => {
            const startDay = w * 7 + 1
            const x = LABEL_W + dayX(startDay)
            return (
              <g key={w}>
                <text x={x + 2} y={20} fill="#4a6e54" fontSize={10} fontWeight={500}>
                  Wk {w + 1}
                </text>
                <text x={x + 2} y={36} fill="#2d5c3a" fontSize={9}>
                  Day {startDay}
                </text>
                <line x1={x} y1={0} x2={x} y2={totalH} stroke="#162b1c" strokeWidth={1} />
              </g>
            )
          })}

          {/* Task label column header */}
          <text x={8} y={32} fill="#8ab994" fontSize={10} fontWeight={600}
            letterSpacing={1}>TASK</text>

          {/* ── Row backgrounds ─────────────────────────────────── */}
          {subtasks.map((s, i) => (
            <rect
              key={`bg-${s.id}`}
              x={0} y={HDR_H + i * ROW_H}
              width={LABEL_W + chartW} height={ROW_H}
              fill={i % 2 === 0 ? '#0d1f12' : '#0a1a0f'}
            />
          ))}

          {/* ── Gantt bars ───────────────────────────────────────── */}
          {subtasks.map((s, i) => {
            const c = CATEGORY_COLORS[s.category] ?? CATEGORY_COLORS.crop
            const opacity = STATUS_OPACITY[s.status] ?? 0.8
            const x = LABEL_W + barX(s)
            const y = HDR_H + i * ROW_H + 7
            const w = barW(s)
            const h = ROW_H - 14
            const isHovered = hoveredId === s.id

            return (
              <g key={s.id}>
                {/* Task name label */}
                <text
                  x={8} y={HDR_H + i * ROW_H + ROW_H / 2 + 4}
                  fill={isHovered ? '#e8f5eb' : '#8ab994'}
                  fontSize={11}
                  fontWeight={isHovered ? 600 : 400}
                >
                  {s.name.length > 22 ? s.name.slice(0, 21) + '…' : s.name}
                </text>

                {/* Status indicator dot */}
                <circle
                  cx={LABEL_W - 12}
                  cy={HDR_H + i * ROW_H + ROW_H / 2}
                  r={3.5}
                  fill={
                    s.status === 'completed' ? '#4da668' :
                    s.status === 'in_progress' ? '#d4a853' :
                    s.status === 'replanned' ? '#818cf8' :
                    s.status === 'blocked' ? '#ef4444' : '#2d5c3a'
                  }
                />

                {/* Bar */}
                <motion.rect
                  x={x} y={y}
                  width={w} height={h}
                  rx={5} ry={5}
                  fill={c.fill}
                  fillOpacity={isHovered ? 1 : opacity}
                  initial={{ scaleX: 0, originX: x }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.7, delay: 0.05 * i, ease: 'easeOut' }}
                  style={{ cursor: 'pointer', transformOrigin: `${x}px center` }}
                  onMouseEnter={(e) => {
                    setHoveredId(s.id)
                    const rect = containerRef.current?.getBoundingClientRect()
                    if (rect) {
                      setTooltip({ subtask: s, x: e.clientX - rect.left, y: e.clientY - rect.top })
                    }
                  }}
                  onMouseLeave={() => { setHoveredId(null); setTooltip(null) }}
                />

                {/* Replanned stripe */}
                {s.status === 'replanned' && (
                  <rect x={x} y={y} width={w} height={h} rx={5} ry={5}
                    fill="url(#replanned-stripe)" fillOpacity={0.25} />
                )}

                {/* Bar label if wide enough */}
                {w > 50 && (
                  <text
                    x={x + 6} y={y + h / 2 + 4}
                    fill="white" fillOpacity={0.85} fontSize={9} fontWeight={600}
                  >
                    D{s.day_start}–{s.day_end}
                  </text>
                )}
              </g>
            )
          })}

          {/* ── Current day marker ───────────────────────────────── */}
          {currentDay > 0 && currentDay <= 90 && (
            <g>
              <line
                x1={LABEL_W + dayX(currentDay)} y1={0}
                x2={LABEL_W + dayX(currentDay)} y2={totalH}
                stroke="#d4a853" strokeWidth={2} strokeDasharray="4,3"
              />
              <rect
                x={LABEL_W + dayX(currentDay) - 20} y={HDR_H - 18}
                width={42} height={16} rx={4}
                fill="#d4a853"
              />
              <text
                x={LABEL_W + dayX(currentDay) - 14} y={HDR_H - 6}
                fill="black" fontSize={9} fontWeight={700}
              >
                Day {currentDay}
              </text>
            </g>
          )}

          {/* Pattern def for replanned */}
          <defs>
            <pattern id="replanned-stripe" patternUnits="userSpaceOnUse" width={8} height={8} patternTransform="rotate(45)">
              <line x1={0} y1={0} x2={0} y2={8} stroke="white" strokeWidth={3} />
            </pattern>
          </defs>
        </svg>

        {/* Tooltip */}
        {tooltip && (
          <div
            className="custom-tooltip absolute pointer-events-none z-30 max-w-xs"
            style={{ left: Math.min(tooltip.x + 12, 600), top: tooltip.y + 8 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ background: CATEGORY_COLORS[tooltip.subtask.category]?.fill }}
              />
              <span className="font-semibold text-white text-xs">{tooltip.subtask.name}</span>
            </div>
            <div className="space-y-1 text-xs text-forest-300">
              <div>📅 Day {tooltip.subtask.day_start} → {tooltip.subtask.day_end}</div>
              <div>🎯 Confidence: {tooltip.subtask.confidence.toFixed(0)}%</div>
              <div>💰 Cost: ₹{tooltip.subtask.cost_estimate.toLocaleString('en-IN')}</div>
              <div>📌 Status: <span className="capitalize">{tooltip.subtask.status.replace('_', ' ')}</span></div>
              {tooltip.subtask.dependencies.length > 0 && (
                <div>🔗 Deps: {tooltip.subtask.dependencies.join(', ')}</div>
              )}
              <div className="text-forest-400 text-xs mt-1">{tooltip.subtask.description.slice(0, 80)}…</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
