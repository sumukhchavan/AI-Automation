// All shared TypeScript types for AgriForge AI

export type SeasonMode = 'optimistic' | 'conservative' | 'climate_resilient'
export type SubtaskStatus = 'pending' | 'in_progress' | 'completed' | 'replanned' | 'blocked'
export type EventType = 'drought' | 'heavy_rain' | 'cyclone' | 'price_crash' | 'pest_outbreak' | 'good_rain' | 'price_surge'

export interface FarmProfile {
  name: string
  size_acres: number
  location: string
  lat: number
  lng: number
  soil_type: string
  season: string
  goal: string
  mode: SeasonMode
  crops_preference?: string[]
}

export interface Subtask {
  id: string
  name: string
  category: 'soil' | 'crop' | 'water' | 'pest' | 'market' | 'input' | 'harvest'
  day_start: number
  day_end: number
  status: SubtaskStatus
  confidence: number
  dependencies: string[]
  description: string
  actions: string[]
  cost_estimate: number
  revenue_estimate: number
  assigned_to: string
  location_hint: string
}

export interface ForecastDataPoint {
  day: number
  profit: number
  yield_kg: number
  water_use_liters: number
  confidence: number
  cumulative_cost: number
  cumulative_revenue: number
}

export interface AdaptationEvent {
  id: string
  trigger: string
  description: string
  affected_tasks: string[]
  timestamp: string
  before_summary: string
  after_summary: string
  profit_delta: number
  water_delta_pct: number
  severity: 'low' | 'medium' | 'high' | 'critical'
}

export interface FarmPlan {
  id: string
  profile: FarmProfile
  subtasks: Subtask[]
  forecast: ForecastDataPoint[]
  adaptations: AdaptationEvent[]
  overall_confidence: number
  total_cost: number
  projected_revenue: number
  projected_profit: number
  water_savings_pct: number
  status: string
  days_elapsed: number
  created_at: string
  updated_at: string
}

export interface WeatherData {
  day: number
  date: string
  rainfall_mm: number
  humidity_pct: number
  temp_avg_c: number
  temp_max_c: number
  temp_min_c: number
  wind_speed_kmh: number
  cloud_cover_pct: number
  water_stress_index: number
  soil_moisture_pct: number
}

export interface MarketPrice {
  crop: string
  price_per_qtl: number
  msp: number | null
  below_msp: boolean
  mandi: string
  unit: string
  trend: string
}

export interface NdviData {
  day: number
  ndvi: number
  ndvi_category: string
  soil_moisture_pct: number
  crop_health_index: number
  stress_detected: boolean
  stress_type: string
}

export interface DashboardData {
  plan: FarmPlan
  ndvi_series: NdviData[]
  current_weather: WeatherData[]
  market_prices: MarketPrice[]
  latest_ndvi: NdviData
}

export interface PlanRequest {
  profile: FarmProfile
}

export interface AdaptRequest {
  plan_id: string
  event_type: EventType
  severity: number
  day: number
}

export interface SimulateRequest {
  plan_id: string
  scenario: EventType
  severity: number
  day: number
}
