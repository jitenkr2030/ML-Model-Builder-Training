import React from 'react'
import { Bell, Search, Settings, Menu, X } from 'lucide-react'
import classNames from 'classnames'

function Header({ onContextSidebarToggle }) {
  return (
    <header className="bg-[#141414] border-b border-[#27272A] px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          {/* Context Sidebar Toggle */}
          <button
            onClick={onContextSidebarToggle}
            className="p-2 rounded-md hover:bg-[#27272A] transition-colors lg:hidden"
          >
            <Menu className="w-5 h-5 text-[#A1A1AA]" />
          </button>
          
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#A1A1AA]" />
            <input
              type="text"
              placeholder="Search models, datasets, projects..."
              className="input pl-10 pr-4 w-80 bg-[#0A0A0A]"
            />
          </div>
        </div>
        
        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <div className="relative">
            <button className="p-2 rounded-md hover:bg-[#27272A] transition-colors relative">
              <Bell className="w-5 h-5 text-[#A1A1AA]" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#EF4444] rounded-full"></span>
            </button>
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center space-x-2">
            <button className="btn btn-ghost text-sm">
              <Cpu className="w-4 h-4 mr-2" />
              GPU Cluster
            </button>
            <button className="btn btn-primary text-sm">
              New Project
            </button>
          </div>
          
          {/* User Menu */}
          <div className="relative">
            <button className="flex items-center space-x-2 p-2 rounded-md hover:bg-[#27272A] transition-colors">
              <div className="w-8 h-8 bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-white">AD</span>
              </div>
              <div className="text-left">
                <p className="text-sm font-medium text-[#F4F4F5]">AI Developer</p>
                <p className="text-xs text-[#A1A1AA]">Pro Plan</p>
              </div>
            </button>
          </div>
        </div>
      </div>
      
      {/* Quick Stats Bar */}
      <div className="mt-4 grid grid-cols-4 gap-4">
        <div className="bg-[#0A0A0A] rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#A1AA] uppercase tracking-wide">Active Models</p>
              <p className="text-2xl font-semibold text-[#F4F4F5] mt-1">12</p>
            </div>
            <div className="w-8 h-8 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <Brain className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-xs text-[#22C55E] font-medium">+2 this week</span>
          </div>
        </div>
        
        <div className="bg-[#0A0A0A] rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#A1AA] uppercase tracking-wide">Training Hours</p>
              <p className="text-2xl font-semibold text-[#F4F4F5] mt-1">156</p>
            </div>
            <div className="w-8 h-8 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <Cpu className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-xs text-[#22C55E] font-medium">89% of quota</span>
          </div>
        </div>
        
        <div className="bg-[#0A0A0A] rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#A1AA] uppercase tracking-wide">API Calls</p>
              <p className="text-2xl font-semibold text-[#F4F4F5] mt-1">1.2M</p>
            </div>
            <div className="w-8 h-8 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-xs text-[#22C55E] font-medium">+15% this month</span>
          </div>
        </div>
        
        <div className="bg-[#0A0A0A] rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-[#A1AA] uppercase tracking-wide">Revenue</p>
              <p className="text-2xl font-semibold text-[#F4F4F5] mt-1">$8.4K</p>
            </div>
            <div className="w-8 h-8 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-xs text-[#22C55E] font-medium">+23% this month</span>
          </div>
        </div>
      </div>
    </header>
  )
}

// Import missing icons
import { Cpu, Brain, Activity, DollarSign } from 'lucide-react'

export default Header