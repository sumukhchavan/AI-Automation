import { useState } from 'react'
import { motion } from 'framer-motion'
import { Sprout, Sun, Moon, Bell, Menu, X } from 'lucide-react'
import { usePlanStore } from '../store/planStore'
import { Link } from 'react-router-dom'

export default function Navbar() {
  const { darkMode, toggleDarkMode, plan } = usePlanStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-forest-800/60"
      style={{ background: 'rgba(15, 31, 20, 0.92)', backdropFilter: 'blur(12px)' }}>
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-forest-500/20 border border-forest-500/40
                          flex items-center justify-center group-hover:bg-forest-500/30 transition-colors">
            <Sprout className="w-4.5 h-4.5 text-forest-400" />
          </div>
          <div>
            <span className="font-display font-bold text-white text-lg leading-none">AgriForge</span>
            <span className="text-forest-400 font-bold text-lg"> AI</span>
          </div>
          <span className="hidden sm:block ml-1 text-xs font-medium bg-earth-500/20 text-earth-300
                           border border-earth-500/30 px-2 py-0.5 rounded-full">
            Kharif 2026
          </span>
        </Link>

        {/* Center — plan name */}
        {plan && (
          <div className="hidden md:flex items-center gap-2 text-sm text-forest-300">
            <span className="w-2 h-2 rounded-full bg-forest-400 animate-pulse" />
            <span>{plan.profile.name}</span>
            <span className="text-forest-600">·</span>
            <span>{plan.profile.size_acres} ac · {plan.profile.location}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          {plan && (
            <button className="relative p-2 rounded-lg hover:bg-forest-800/50 transition-colors">
              <Bell className="w-4.5 h-4.5 text-forest-400" />
              {plan.adaptations.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-earth-400" />
              )}
            </button>
          )}

          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-forest-800/50 transition-colors"
            aria-label="Toggle dark mode"
          >
            {darkMode
              ? <Sun className="w-4.5 h-4.5 text-earth-400" />
              : <Moon className="w-4.5 h-4.5 text-forest-400" />
            }
          </button>

          <Link
            to="/"
            className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-forest-300
                       hover:text-white px-3 py-1.5 rounded-lg hover:bg-forest-800/50 transition-colors"
          >
            New Plan
          </Link>

          {plan && (
            <Link
              to="/dashboard"
              className="btn-primary text-sm py-2 hidden sm:flex"
            >
              Dashboard
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
