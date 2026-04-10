import { create } from 'zustand'
import type { FarmPlan, DashboardData, AdaptRequest, SimulateRequest, EventType } from '../types'
import { farmApi } from '../lib/api'

interface PlanState {
  plan: FarmPlan | null
  dashboard: DashboardData | null
  simulatedPlan: FarmPlan | null
  isLoading: boolean
  isSimulating: boolean
  isAdapting: boolean
  error: string | null
  darkMode: boolean

  // Actions
  createPlan: (profile: any) => Promise<void>
  loadDashboard: (planId: string) => Promise<void>
  adaptPlan: (req: AdaptRequest) => Promise<void>
  simulatePlan: (req: SimulateRequest) => Promise<void>
  clearSimulation: () => void
  toggleDarkMode: () => void
  setError: (msg: string | null) => void
}

export const usePlanStore = create<PlanState>((set, get) => ({
  plan: null,
  dashboard: null,
  simulatedPlan: null,
  isLoading: false,
  isSimulating: false,
  isAdapting: false,
  error: null,
  darkMode: true,

  createPlan: async (profile) => {
    set({ isLoading: true, error: null })
    try {
      const plan = await farmApi.createPlan({ profile })
      // Load full dashboard
      const dashboard = await farmApi.getDashboard(plan.id)
      set({ plan, dashboard, isLoading: false })
      // Persist plan ID
      localStorage.setItem('agriforge_plan_id', plan.id)
    } catch (e: any) {
      set({ isLoading: false, error: e?.message || 'Failed to create plan' })
    }
  },

  loadDashboard: async (planId: string) => {
    set({ isLoading: true, error: null })
    try {
      const dashboard = await farmApi.getDashboard(planId)
      set({ plan: dashboard.plan, dashboard, isLoading: false })
    } catch (e: any) {
      set({ isLoading: false, error: e?.message || 'Failed to load dashboard' })
    }
  },

  adaptPlan: async (req: AdaptRequest) => {
    set({ isAdapting: true, error: null })
    try {
      const updatedPlan = await farmApi.adaptPlan(req)
      const dashboard = await farmApi.getDashboard(updatedPlan.id)
      set({ plan: updatedPlan, dashboard, isAdapting: false })
    } catch (e: any) {
      set({ isAdapting: false, error: e?.message || 'Adaptation failed' })
    }
  },

  simulatePlan: async (req: SimulateRequest) => {
    set({ isSimulating: true, error: null })
    try {
      const simPlan = await farmApi.simulateScenario(req)
      set({ simulatedPlan: simPlan, isSimulating: false })
    } catch (e: any) {
      set({ isSimulating: false, error: e?.message || 'Simulation failed' })
    }
  },

  clearSimulation: () => set({ simulatedPlan: null }),

  toggleDarkMode: () => {
    const next = !get().darkMode
    set({ darkMode: next })
    if (next) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  },

  setError: (msg) => set({ error: msg }),
}))
