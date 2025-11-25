import React, { useState, useEffect } from 'react'
import { 
  Play, 
  Pause, 
  Square, 
  Settings, 
  BarChart3, 
  Activity,
  Cpu,
  Clock,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Zap,
  Target,
  Gauge
} from 'lucide-react'
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'

// Sample training data
const sampleTrainingRuns = [
  {
    id: '1',
    name: 'Customer Churn Model',
    status: 'training',
    progress: 67,
    epoch: 67,
    totalEpochs: 100,
    accuracy: 0.924,
    loss: 0.184,
    learningRate: 0.001,
    estimatedTimeRemaining: '45 minutes',
    gpuUtilization: 89,
    memoryUsage: '7.2GB / 8GB',
    startTime: '2024-01-15T10:30:00Z',
    dataset: 'Customer Reviews',
    model: 'Random Forest',
  },
  {
    id: '2',
    name: 'Image Classifier',
    status: 'completed',
    progress: 100,
    epoch: 50,
    totalEpochs: 50,
    accuracy: 0.887,
    loss: 0.324,
    learningRate: 0.01,
    estimatedTimeRemaining: '0 minutes',
    gpuUtilization: 0,
    memoryUsage: '0GB / 8GB',
    startTime: '2024-01-15T08:00:00Z',
    endTime: '2024-01-15T10:15:00Z',
    dataset: 'Product Images',
    model: 'ResNet-50',
  },
  {
    id: '3',
    name: 'Sales Forecasting',
    status: 'failed',
    progress: 23,
    epoch: 23,
    totalEpochs: 100,
    accuracy: 0.756,
    loss: 1.234,
    learningRate: 0.0001,
    estimatedTimeRemaining: 'N/A',
    gpuUtilization: 0,
    memoryUsage: '0GB / 8GB',
    startTime: '2024-01-15T06:30:00Z',
    error: 'Out of memory error',
    dataset: 'Sales Time Series',
    model: 'LSTM',
  }
]

const trainingMetrics = [
  { epoch: 0, accuracy: 0.65, loss: 1.2, val_accuracy: 0.62, val_loss: 1.35 },
  { epoch: 10, accuracy: 0.73, loss: 0.98, val_accuracy: 0.71, val_loss: 1.05 },
  { epoch: 20, accuracy: 0.81, loss: 0.78, val_accuracy: 0.79, val_loss: 0.82 },
  { epoch: 30, accuracy: 0.85, loss: 0.62, val_accuracy: 0.83, val_loss: 0.67 },
  { epoch: 40, accuracy: 0.87, loss: 0.51, val_accuracy: 0.85, val_loss: 0.56 },
  { epoch: 50, accuracy: 0.89, loss: 0.43, val_accuracy: 0.87, val_loss: 0.48 },
  { epoch: 60, accuracy: 0.91, loss: 0.38, val_accuracy: 0.89, val_loss: 0.42 },
  { epoch: 70, accuracy: 0.92, loss: 0.34, val_accuracy: 0.91, val_loss: 0.38 }
]

const hyperparameterOptimization = [
  { params: 'learning_rate: 0.001', accuracy: 0.924, time: '2h 15m', status: 'best' },
  { params: 'learning_rate: 0.01', accuracy: 0.887, time: '1h 45m', status: 'completed' },
  { params: 'learning_rate: 0.0001', accuracy: 0.902, time: '2h 30m', status: 'completed' },
  { params: 'batch_size: 32', accuracy: 0.918, time: '2h 10m', status: 'completed' },
  { params: 'batch_size: 64', accuracy: 0.895, time: '1h 55m', status: 'completed' }
]

function Training() {
  const [trainingRuns, setTrainingRuns] = useState(sampleTrainingRuns)
  const [selectedRun, setSelectedRun] = useState(sampleTrainingRuns[0])
  const [showNewTrainingModal, setShowNewTrainingModal] = useState(false)
  const [trainingStats, setTrainingStats] = useState({
    totalHours: 156,
    activeRuns: 1,
    completedModels: 12,
    successRate: 91.7
  })

  const getStatusIcon = (status) => {
    const icons = {
      training: Activity,
      completed: CheckCircle,
      failed: AlertCircle,
      pending: Clock,
    }
    const Icon = icons[status] || Clock
    return <Icon className="w-5 h-5" />
  }

  const getStatusColor = (status) => {
    const colors = {
      training: '#F59E0B',
      completed: '#22C55E',
      failed: '#EF4444',
      pending: '#A1A1AA',
    }
    return colors[status] || '#A1A1AA'
  }

  const getProgressColor = (status) => {
    const colors = {
      training: '#F59E0B',
      completed: '#22C55E',
      failed: '#EF4444',
    }
    return colors[status] || '#A1A1AA'
  }

  const formatDuration = (startTime, endTime) => {
    const start = new Date(startTime)
    const end = endTime ? new Date(endTime) : new Date()
    const duration = end - start
    const hours = Math.floor(duration / (1000 * 60 * 60))
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  const handlePauseRun = (runId) => {
    setTrainingRuns(runs => 
      runs.map(run => 
        run.id === runId 
          ? { ...run, status: 'pending' }
          : run
      )
    )
  }

  const handleResumeRun = (runId) => {
    setTrainingRuns(runs => 
      runs.map(run => 
        run.id === runId 
          ? { ...run, status: 'training' }
          : run
      )
    )
  }

  const handleStopRun = (runId) => {
    setTrainingRuns(runs => 
      runs.map(run => 
        run.id === runId 
          ? { ...run, status: 'failed', progress: 0 }
          : run
      )
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Training Center</h1>
          <p className="text-[#A1A1AA]">Monitor and manage your ML model training runs</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn btn-ghost">
            <Settings className="w-4 h-4 mr-2" />
            GPU Settings
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => setShowNewTrainingModal(true)}
          >
            <Play className="w-4 h-4 mr-2" />
            Start New Training
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Training Hours</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{trainingStats.totalHours}</p>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
            <span className="text-sm text-[#22C55E] font-medium">+15% this week</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Active Runs</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{trainingStats.activeRuns}</p>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#A1A1AA]">Running on 1 GPU</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Completed Models</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{trainingStats.completedModels}</p>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#A1A1AA]">This month</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Success Rate</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{trainingStats.successRate}%</p>
            </div>
            <div className="w-10 h-10 bg-[#8B5CF6] rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#22C55E] font-medium">+2% improvement</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Training Runs List */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-6">Active Training Runs</h3>
            
            <div className="space-y-4">
              {trainingRuns.map(run => {
                const isSelected = selectedRun?.id === run.id
                const duration = formatDuration(run.startTime, run.endTime)
                
                return (
                  <div
                    key={run.id}
                    className={`p-4 rounded-lg border transition-all cursor-pointer ${
                      isSelected 
                        ? 'border-[#3B82F6] bg-[#3B82F6]/10' 
                        : 'border-[#27272A] hover:border-[#A1A1AA]'
                    }`}
                    onClick={() => setSelectedRun(run)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-medium text-[#F4F4F5] mb-1">{run.name}</h4>
                        <div className="flex items-center space-x-4 text-sm text-[#A1A1AA]">
                          <span>{run.dataset}</span>
                          <span>•</span>
                          <span>{run.model}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(run.status)}
                          <span 
                            className="text-sm font-medium capitalize"
                            style={{ color: getStatusColor(run.status) }}
                          >
                            {run.status}
                          </span>
                        </div>
                        <button className="text-[#A1A1AA] hover:text-[#F4F4F5]">
                          <Settings className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {/* Progress */}
                    <div className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-[#A1A1AA]">
                          Epoch {run.epoch}/{run.totalEpochs}
                        </span>
                        <span className="text-[#F4F4F5]">{run.progress}%</span>
                      </div>
                      <div className="w-full bg-[#27272A] rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all duration-300"
                          style={{ 
                            backgroundColor: getProgressColor(run.status),
                            width: `${run.progress}%`
                          }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Metrics */}
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-[#A1A1AA]">Accuracy</p>
                        <p className="text-[#F4F4F5] font-medium">{(run.accuracy * 100).toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-[#A1A1AA]">Loss</p>
                        <p className="text-[#F4F4F5] font-medium">{run.loss.toFixed(3)}</p>
                      </div>
                      <div>
                        <p className="text-[#A1A1AA]">Duration</p>
                        <p className="text-[#F4F4F5] font-medium">{duration}</p>
                      </div>
                    </div>
                    
                    {/* Controls */}
                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#27272A]">
                      <div className="flex items-center space-x-2 text-sm text-[#A1A1AA]">
                        <Cpu className="w-4 h-4" />
                        <span>GPU {run.gpuUtilization}%</span>
                        <span>•</span>
                        <span>{run.memoryUsage}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {run.status === 'training' && (
                          <>
                            <button
                              className="p-2 text-[#F59E0B] hover:text-[#F4F4F5] transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                handlePauseRun(run.id)
                              }}
                            >
                              <Pause className="w-4 h-4" />
                            </button>
                            <button
                              className="p-2 text-[#EF4444] hover:text-[#F4F4F5] transition-colors"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleStopRun(run.id)
                              }}
                            >
                              <Square className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {run.status === 'pending' && (
                          <button
                            className="p-2 text-[#22C55E] hover:text-[#F4F4F5] transition-colors"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleResumeRun(run.id)
                            }}
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        
        {/* Selected Run Details */}
        <div className="space-y-6">
          {/* Real-time Metrics */}
          {selectedRun && (
            <div className="card">
              <h4 className="text-lg font-semibold text-[#F4F4F5] mb-4">Real-time Metrics</h4>
              
              {/* Charts */}
              <div className="space-y-6">
                {/* Training Progress */}
                <div>
                  <h5 className="text-sm font-medium text-[#F4F4F5] mb-3">Training Progress</h5>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trainingMetrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                        <XAxis dataKey="epoch" stroke="#A1A1AA" />
                        <YAxis stroke="#A1A1AA" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#141414', 
                            border: '1px solid #27272A', 
                            borderRadius: '8px',
                            color: '#F4F4F5'
                          }} 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="accuracy" 
                          stroke="#22C55E" 
                          fill="#22C55E" 
                          fillOpacity={0.2}
                          name="Training Accuracy"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="val_accuracy" 
                          stroke="#3B82F6" 
                          fill="#3B82F6" 
                          fillOpacity={0.2}
                          name="Validation Accuracy"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                {/* Loss */}
                <div>
                  <h5 className="text-sm font-medium text-[#F4F4F5] mb-3">Loss</h5>
                  <div className="h-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trainingMetrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                        <XAxis dataKey="epoch" stroke="#A1A1AA" />
                        <YAxis stroke="#A1A1AA" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#141414', 
                            border: '1px solid #27272A', 
                            borderRadius: '8px',
                            color: '#F4F4F5'
                          }} 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="loss" 
                          stroke="#EF4444" 
                          fill="#EF4444" 
                          fillOpacity={0.2}
                          name="Training Loss"
                        />
                        <Area 
                          type="monotone" 
                          dataKey="val_loss" 
                          stroke="#F59E0B" 
                          fill="#F59E0B" 
                          fillOpacity={0.2}
                          name="Validation Loss"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* System Resources */}
          {selectedRun && (
            <div className="card">
              <h4 className="text-lg font-semibold text-[#F4F4F5] mb-4">System Resources</h4>
              
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#A1A1AA]">GPU Utilization</span>
                    <span className="text-[#F4F4F5]">{selectedRun.gpuUtilization}%</span>
                  </div>
                  <div className="w-full bg-[#27272A] rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-[#3B82F6] transition-all duration-300"
                      style={{ width: `${selectedRun.gpuUtilization}%` }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#A1A1AA]">Memory Usage</span>
                    <span className="text-[#F4F4F5]">{selectedRun.memoryUsage}</span>
                  </div>
                  <div className="w-full bg-[#27272A] rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-[#22C55E] transition-all duration-300"
                      style={{ width: '90%' }}
                    ></div>
                  </div>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#A1A1AA]">Temperature</span>
                    <span className="text-[#F4F4F5]">72°C</span>
                  </div>
                  <div className="w-full bg-[#27272A] rounded-full h-2">
                    <div
                      className="h-2 rounded-full bg-[#F59E0B] transition-all duration-300"
                      style={{ width: '60%' }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hyperparameter Optimization */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-[#F4F4F5]">Hyperparameter Optimization</h3>
          <div className="flex items-center space-x-2">
            <button className="btn btn-ghost">
              <Zap className="w-4 h-4 mr-2" />
              Auto ML
            </button>
            <button className="btn btn-primary">
              <Settings className="w-4 h-4 mr-2" />
              Start Search
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#27272A]">
                <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Parameters</th>
                <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Accuracy</th>
                <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Training Time</th>
                <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Status</th>
                <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hyperparameterOptimization.map((result, index) => (
                <tr key={index} className="border-b border-[#27272A] hover:bg-[#0A0A0A]">
                  <td className="py-3 px-4">
                    <span className="text-[#F4F4F5] font-mono text-sm">{result.params}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-[#F4F4F5]">{(result.accuracy * 100).toFixed(1)}%</span>
                      {result.status === 'best' && (
                        <span className="badge badge-success">Best</span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#A1A1AA]">{result.time}</td>
                  <td className="py-3 px-4">
                    {getStatusIcon(result.status)}
                  </td>
                  <td className="py-3 px-4">
                    <button className="btn btn-ghost text-sm">
                      Apply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Training Modal */}
      {showNewTrainingModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#141414] rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#F4F4F5]">Start New Training</h2>
              <button 
                className="text-[#A1A1AA] hover:text-[#F4F4F5]"
                onClick={() => setShowNewTrainingModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              {/* Model Configuration */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Model Configuration</h3>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Model Type
                  </label>
                  <select className="input w-full">
                    <option>Random Forest</option>
                    <option>XGBoost</option>
                    <option>Neural Network</option>
                    <option>ResNet-50</option>
                    <option>BERT</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Dataset
                  </label>
                  <select className="input w-full">
                    <option>Customer Reviews Dataset</option>
                    <option>Product Images Dataset</option>
                    <option>Sales Time Series</option>
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Learning Rate
                    </label>
                    <input 
                      type="number" 
                      step="0.0001"
                      className="input w-full"
                      defaultValue="0.001"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Batch Size
                    </label>
                    <input 
                      type="number" 
                      className="input w-full"
                      defaultValue="32"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Epochs
                  </label>
                  <input 
                    type="number" 
                    className="input w-full"
                    defaultValue="100"
                  />
                </div>
              </div>
              
              {/* Advanced Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Advanced Settings</h3>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Optimization Algorithm
                  </label>
                  <select className="input w-full">
                    <option>Adam</option>
                    <option>SGD</option>
                    <option>RMSprop</option>
                    <option>AdamW</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Hardware
                  </label>
                  <select className="input w-full">
                    <option>GPU (RTX 3080)</option>
                    <option>GPU (RTX 4090)</option>
                    <option>CPU Only</option>
                    <option>Distributed Training</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Training Name
                  </label>
                  <input 
                    type="text" 
                    className="input w-full"
                    placeholder="My Model Training"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Notes
                  </label>
                  <textarea 
                    className="input w-full h-24"
                    placeholder="Training notes..."
                  ></textarea>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-8">
              <button 
                className="btn btn-ghost"
                onClick={() => setShowNewTrainingModal(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setShowNewTrainingModal(false)
                  // Handle new training start
                }}
              >
                Start Training
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Training