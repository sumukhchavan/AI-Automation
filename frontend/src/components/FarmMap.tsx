import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { FarmPlan, WeatherData } from '../types'

// Fix default marker icons for Vite
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const farmIcon = L.divIcon({
  html: `<div style="
    width:36px;height:36px;border-radius:50% 50% 50% 0;
    background:#2d8a4e;border:3px solid #fff;
    transform:rotate(-45deg);
    display:flex;align-items:center;justify-content:center;
    box-shadow:0 2px 8px rgba(0,0,0,0.4);
  ">
    <span style="transform:rotate(45deg);font-size:14px;">🌾</span>
  </div>`,
  className: '',
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
})

function RecenterMap({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  useEffect(() => { map.setView([lat, lng], 13) }, [lat, lng, map])
  return null
}

interface Props {
  plan: FarmPlan
  weather?: WeatherData | null
}

export default function FarmMap({ plan, weather }: Props) {
  const { lat, lng, location, size_acres, soil_type } = plan.profile
  const radius = Math.sqrt(size_acres * 4047) // acres → approx radius in meters

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-5 pt-4 pb-2 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-white text-sm">Farm Location</h3>
          <p className="text-forest-500 text-xs">{location} · {size_acres} acres</p>
        </div>
        {weather && (
          <div className="flex items-center gap-3 text-xs text-forest-400">
            <span>🌡️ {weather.temp_avg_c}°C</span>
            <span>🌧️ {weather.rainfall_mm}mm</span>
            <span>💧 {weather.humidity_pct}%</span>
          </div>
        )}
      </div>

      <MapContainer
        center={[lat, lng]}
        zoom={13}
        style={{ height: '280px', width: '100%' }}
        scrollWheelZoom={false}
        zoomControl={true}
      >
        <RecenterMap lat={lat} lng={lng} />

        {/* OSM base layer */}
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Farm area circle */}
        <Circle
          center={[lat, lng]}
          radius={radius}
          pathOptions={{
            color: '#4da668',
            fillColor: '#4da668',
            fillOpacity: 0.18,
            weight: 2,
            dashArray: '6 4',
          }}
        />

        {/* Farm marker */}
        <Marker position={[lat, lng]} icon={farmIcon}>
          <Popup>
            <div style={{ minWidth: 180 }}>
              <p style={{ fontWeight: 700, color: '#e8f5eb', marginBottom: 6 }}>
                🌾 {plan.profile.name}
              </p>
              <p style={{ color: '#8ab994', fontSize: 12, marginBottom: 4 }}>
                📍 {location}
              </p>
              <p style={{ color: '#8ab994', fontSize: 12, marginBottom: 4 }}>
                📐 {size_acres} acres · {soil_type}
              </p>
              <p style={{ color: '#8ab994', fontSize: 12, marginBottom: 4 }}>
                📊 Confidence: {plan.overall_confidence.toFixed(0)}%
              </p>
              <p style={{ color: '#4da668', fontSize: 12 }}>
                💰 Projected: ₹{plan.projected_profit.toLocaleString('en-IN')}
              </p>
            </div>
          </Popup>
        </Marker>
      </MapContainer>

      {/* Info strip below map */}
      <div className="px-5 py-3 flex flex-wrap gap-4 text-xs text-forest-400">
        <span>📍 {lat.toFixed(4)}°N, {lng.toFixed(4)}°E</span>
        <span>🪨 {soil_type}</span>
        <span>🌡️ Karnataka Deccan Plateau</span>
        {plan.adaptations.length > 0 && (
          <span className="text-earth-400">⚠️ {plan.adaptations.length} active adaptations</span>
        )}
      </div>
    </div>
  )
}
