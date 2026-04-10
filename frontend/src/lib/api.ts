import axios from 'axios'
import type {
  FarmPlan, DashboardData, AdaptRequest, SimulateRequest, PlanRequest
} from '../types'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

export const farmApi = {
  createPlan: async (req: PlanRequest): Promise<FarmPlan> => {
    const { data } = await api.post<FarmPlan>('/plan', req)
    return data
  },

  getDashboard: async (planId: string): Promise<DashboardData> => {
    const { data } = await api.get<DashboardData>(`/dashboard/${planId}`)
    return data
  },

  adaptPlan: async (req: AdaptRequest): Promise<FarmPlan> => {
    const { data } = await api.post<FarmPlan>('/adapt', req)
    return data
  },

  simulateScenario: async (req: SimulateRequest): Promise<FarmPlan> => {
    const { data } = await api.post<FarmPlan>('/simulate', req)
    return data
  },

  getAdvisory: async (planId: string, channel = 'whatsapp'): Promise<{ message: string }> => {
    const { data } = await api.post('/advisory', { plan_id: planId, channel })
    return data
  },

  listPlans: async () => {
    const { data } = await api.get('/plans')
    return data
  },

  health: async () => {
    const { data } = await api.get('/health')
    return data
  },
}

export default api
