import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Workflow, 
  Database, 
  Cpu, 
  Brain, 
  Rocket, 
  Activity, 
  Users, 
  ShoppingBag, 
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import classNames from 'classnames'

const navigationItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Model Builder', href: '/builder', icon: Workflow },
  { name: 'Datasets', href: '/datasets', icon: Database },
  { name: 'Training', href: '/training', icon: Cpu },
  { name: 'Models Hub', href: '/models', icon: Brain },
  { name: 'Deployment', href: '/deployment', icon: Rocket },
  { name: 'Monitoring', href: '/monitoring', icon: Activity },
  { name: 'Team', href: '/team', icon: Users },
  { name: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
  { name: 'Settings', href: '/settings', icon: Settings },
]

function Sidebar({ isOpen, onToggle }) {
  const location = useLocation()

  return (
    <>
      {/* Collapsed Sidebar */}
      {!isOpen && (
        <div className="w-16 bg-[#141414] border-r border-[#27272A] flex flex-col">
          <div className="p-4 flex justify-center">
            <button
              onClick={onToggle}
              className="p-2 rounded-md hover:bg-[#27272A] transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-[#A1A1AA]" />
            </button>
          </div>
          
          <nav className="flex-1 px-2 py-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href || 
                (item.href === '/dashboard' && location.pathname === '/')
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={classNames(
                    'group flex items-center px-3 py-3 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-[#3B82F6] text-white'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]'
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                </NavLink>
              )
            })}
          </nav>
        </div>
      )}
      
      {/* Expanded Sidebar */}
      {isOpen && (
        <div className="w-64 bg-[#141414] border-r border-[#27272A] flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-[#27272A]">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] rounded-lg flex items-center justify-center">
                  <Workflow className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-[#F4F4F5]">ML Studio</h1>
                  <p className="text-xs text-[#A1A1AA]">AI Development Platform</p>
                </div>
              </div>
              <button
                onClick={onToggle}
                className="p-1.5 rounded-md hover:bg-[#27272A] transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-[#A1A1AA]" />
              </button>
            </div>
          </div>
          
          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href || 
                (item.href === '/dashboard' && location.pathname === '/')
              
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={classNames(
                    'group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200',
                    isActive
                      ? 'bg-[#3B82F6] text-white shadow-glow-primary'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]'
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0 mr-3" />
                  {item.name}
                </NavLink>
              )
            })}
          </nav>
          
          {/* Footer */}
          <div className="p-4 border-t border-[#27272A]">
            <div className="flex items-center space-x-3 p-3 bg-[#0A0A0A] rounded-lg">
              <div className="w-8 h-8 bg-[#27272A] rounded-full flex items-center justify-center">
                <span className="text-xs font-medium text-[#F4F4F5]">AD</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#F4F4F5] truncate">AI Developer</p>
                <p className="text-xs text-[#A1A1AA] truncate">Free Plan</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar