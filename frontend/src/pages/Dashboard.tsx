import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MessageCircle, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react'
import { usePlanStore } from '../store/planStore'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import ForecastCards from '../components/ForecastCards'
import GanttChart from '../components/GanttChart'
import ForecastChart from '../components/ForecastChart'
import FarmMap from '../components/FarmMap'
import AdaptationLog from '../components/AdaptationLog'
import WhatIfSimulator from '../components/WhatIfSimulator'
import SubtaskProgress from '../components/SubtaskProgress'
import AdvisoryModal from '../components/AdvisoryModal'

export default function Dashboard() {
  const navigate = useNavigate()
  const { plan, dashboard, loadDashboard, isLoading, error } = usePlanStore()
  const [showAdvisory, setShowAdvisory] = useState(false)
  const [showSubtasks, setShowSubtasks] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // On mount, try to load from localStorage or redirect
  useEffect(() => {
    const storedId = localStorage.getItem('agriforge_plan_id')
    if (!plan && storedId) {
      loadDashboard(storedId)
    } else if (!plan && !storedId) {
      navigate('/')
    }
  }, [])

  const handleRefresh = async () => {
    if (!plan) return
    setRefreshing(true)
    await loadDashboard(plan.id)
    setRefreshing(false)
  }

  if (isLoading || !plan || !dashboard) {
    return (
      <div className="min-h-screen bg-[#0a1409] flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-forest-800 border-t-forest-400 rounded-full spin-slow mx-auto mb-4" />
          <p className="text-forest-400">Loading your farm plan…</p>
          {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
        </div>
      </div>
    )
  }

  const weather0 = dashboard.current_weather?.[0] ?? null
  const displayPlan = usePlanStore.getState().simulatedPlan ?? plan

  return (
    <div className="min-h-screen bg-[#0a1409]">
      <Navbar />

      {/* Advisory Modal */}
      {showAdvisory && (
        <AdvisoryModal plan={plan} onClose={() => setShowAdvisory(false)} />
      )}

      <div className="max-w-screen-2xl mx-auto px-3 sm:px-5 pb-10">

        {/* ── Top action bar ──────────────────────────────── */}
        <div className="flex items-center justify-between py-4 gap-3 flex-wrap">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight">
              {plan.profile.name}
              {usePlanStore.getState().simulatedPlan && (
                <span className="ml-3 text-sm font-normal text-violet-300 bg-violet-900/30
                                 border border-violet-700/40 px-3 py-0.5 rounded-full">
                  🔮 Simulation Preview
                </span>
              )}
            </h1>
            <p className="text-forest-500 text-xs mt-0.5">
              {plan.profile.location} · {plan.profile.season} · Day {plan.days_elapsed}/90
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="p-2 rounded-xl border border-forest-700/50 text-forest-400
                         hover:bg-forest-800/40 transition-colors"
              title="Refresh dashboard"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setShowAdvisory(true)}
              className="btn-gold text-sm py-2 flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Send Advisory
            </button>
          </div>
        </div>

        {/* ── Main layout: sidebar + content ──────────────── */}
        <div className="flex gap-5 items-start">

          {/* Sidebar */}
          <div className="hidden xl:block flex-shrink-0">
            <Sidebar plan={displayPlan} />
          </div>

          {/* Main content column */}
          <div className="flex-1 min-w-0 space-y-5">

            {/* Row 1: Metric cards */}
            <ForecastCards
              plan={displayPlan}
              weather={dashboard.current_weather}
              marketPrices={dashboard.market_prices}
              ndvi={dashboard.latest_ndvi}
            />

            {/* Row 2: Gantt chart */}
            <GanttChart
              subtasks={displayPlan.subtasks}
              currentDay={displayPlan.days_elapsed}
            />

            {/* Row 3: Forecast chart + Map (side by side on large screens) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ForecastChart forecast={displayPlan.forecast} />
              <FarmMap plan={displayPlan} weather={weather0} />
            </div>

            {/* Row 4: Adaptation Log + What-If Simulator */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="min-h-64">
                <AdaptationLog adaptations={displayPlan.adaptations} />
              </div>
              <div className="min-h-64">
                <WhatIfSimulator mode="adapt" />
              </div>
            </div>

            {/* Row 5: Subtask progress table (collapsible) */}
            <div className="glass-card overflow-hidden">
              <button
                onClick={() => setShowSubtasks(v => !v)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-forest-900/30
                           transition-colors text-left"
              >
                <div>
                  <span className="font-semibold text-white text-sm">Subtask Progress Table</span>
                  <span className="text-forest-500 text-xs ml-2">
                    {displayPlan.subtasks.length} tasks · click to {showSubtasks ? 'collapse' : 'expand'}
                  </span>
                </div>
                {showSubtasks
                  ? <ChevronUp className="w-4 h-4 text-forest-500" />
                  : <ChevronDown className="w-4 h-4 text-forest-500" />
                }
              </button>
              {showSubtasks && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                >
                  <SubtaskProgress subtasks={displayPlan.subtasks} />
                </motion.div>
              )}
            </div>

          </div>
        </div>

        {/* Mobile sidebar (below content on small screens) */}
        <div className="xl:hidden mt-5">
          <Sidebar plan={displayPlan} />
        </div>
      </div>
    </div>
  )
}
