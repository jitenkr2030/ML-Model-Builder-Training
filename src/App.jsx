import React, { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Dashboard from './pages/Dashboard'
import ModelBuilder from './pages/ModelBuilder'
import DatasetManager from './pages/DatasetManager'
import Training from './pages/Training'
import PretrainedModels from './pages/PretrainedModels'
import Deployment from './pages/Deployment'
import Monitoring from './pages/Monitoring'
import Team from './pages/Team'
import Marketplace from './pages/Marketplace'
import Settings from './pages/Settings'

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [contextSidebarOpen, setContextSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F4F4F5] flex">
      {/* Main Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onToggle={() => setSidebarOpen(!sidebarOpen)} 
      />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <Header 
          onContextSidebarToggle={() => setContextSidebarOpen(!contextSidebarOpen)}
        />
        
        {/* Main Content */}
        <main className="flex-1 p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/builder" element={<ModelBuilder />} />
            <Route path="/datasets" element={<DatasetManager />} />
            <Route path="/training" element={<Training />} />
            <Route path="/models" element={<PretrainedModels />} />
            <Route path="/deployment" element={<Deployment />} />
            <Route path="/monitoring" element={<Monitoring />} />
            <Route path="/team" element={<Team />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
      
      {/* Context Sidebar */}
      {contextSidebarOpen && (
        <div className="w-80 bg-[#141414] border-l border-[#27272A] p-6 animate-slide-in">
          <div className="text-sm text-[#A1A1AA] mb-4">Context Panel</div>
          <div className="glass rounded-lg p-4">
            <p className="text-sm">Contextual information will appear here based on your current view.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default App