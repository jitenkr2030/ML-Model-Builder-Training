import React, { useState } from 'react'
import { 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Clock,
  Target,
  Zap,
  BarChart3,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Bell,
  Settings
} from 'lucide-react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

// Sample monitoring data
const sampleMetrics = {
  accuracy: [
    { time: '00:00', value: 94.2 },
    { time: '04:00', value: 94.1 },
    { time: '08:00', value: 94.3 },
    { time: '12:00', value: 94.0 },
    { time: '16:00', value: 94.2 },
    { time: '20:00', value: 94.4 },
  ],
  latency: [
    { time: '00:00', value: 45 },
    { time: '04:00', value: 42 },
    { time: '08:00', value: 48 },
    { time: '12:00', value: 52 },
    { time: '16:00', value: 47 },
    { time: '20:00', value: 44 },
  ],
  requests: [
    { time: '00:00', value: 120 },
    { time: '04:00', value: 80 },
    { time: '08:00', value: 200 },
    { time: '12:00', value: 350 },
    { time: '16:00', value: 280 },
    { time: '20:00', value: 150 },
  ],
  errorRate: [
    { time: '00:00', value: 0.2 },
    { time: '04:00', value: 0.1 },
    { time: '08:00', value: 0.3 },
    { time: '12:00', value: 0.5 },
    { time: '16:00', value: 0.4 },
    { time: '20:00', value: 0.2 },
  ]
}

const modelPerformanceData = [
  { model: 'Churn Prediction', accuracy: 94.2, requests: 15420, latency: 45 },
  { model: 'Image Classifier', accuracy: 87.8, requests: 8930, latency: 23 },
  { model: 'Sentiment Analysis', accuracy: 89.3, requests: 12340, latency: 67 },
  { model: 'Sales Forecasting', accuracy: 91.5, requests: 5670, latency: 1200 },
]

const alertData = [
  {
    id: '1',
    type: 'warning',
    title: 'High Error Rate',
    message: 'Image Classifier error rate increased to 2.1% (threshold: 1%)',
    time: '2 minutes ago',
    model: 'Product Image Classifier',
    severity: 'medium'
  },
  {
    id: '2',
    type: 'error',
    title: 'Model Drift Detected',
    message: 'Significant data distribution shift detected in customer data',
    time: '15 minutes ago',
    model: 'Customer Churn Prediction',
    severity: 'high'
  },
  {
    id: '3',
    type: 'success',
    title: 'Performance Improved',
    message: 'Sales Forecasting model accuracy improved by 2.3%',
    time: '1 hour ago',
    model: 'Sales Forecasting',
    severity: 'low'
  }
]

const resourceUsageData = [
  { name: 'GPU Memory', used: 7.2, total: 8, color: '#3B82F6' },
  { name: 'CPU Usage', used: 65, total: 100, color: '#22C55E' },
  { name: 'Network', used: 2.1, total: 10, color: '#F59E0B' },
  { name: 'Storage', used: 450, total: 1000, color: '#EF4444' }
]

function Monitoring() {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h')
  const [selectedModel, setSelectedModel] = useState('all')
  const [autoRefresh, setAutoRefresh] = useState(true)

  const timeRangeOptions = [
    { value: '1h', label: 'Last Hour' },
    { value: '24h', label: 'Last 24 Hours' },
    { value: '7d', label: 'Last 7 Days' },
    { value: '30d', label: 'Last 30 Days' },
  ]

  const getAlertIcon = (type) => {
    const icons = {
      error: AlertTriangle,
      warning: AlertTriangle,
      success: TrendingUp,
    }
    return icons[type] || AlertTriangle
  }

  const getAlertColor = (type) => {
    const colors = {
      error: '#EF4444',
      warning: '#F59E0B',
      success: '#22C55E',
    }
    return colors[type] || '#A1A1AA'
  }

  const getSeverityBadge = (severity) => {
    const badges = {
      high: 'badge-error',
      medium: 'badge-warning',
      low: 'badge-primary',
    }
    return badges[severity] || 'badge-primary'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Model Monitoring</h1>
          <p className="text-[#A1A1AA]">Real-time performance monitoring and alerting</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <button
              className={`p-2 rounded-md transition-colors ${
                autoRefresh ? 'bg-[#3B82F6] text-white' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
              }`}
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            </button>
            <span className="text-sm text-[#A1A1AA]">
              {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
            </span>
          </div>
          
          <button className="btn btn-ghost">
            <Settings className="w-4 h-4 mr-2" />
            Configure Alerts
          </button>
          <button className="btn btn-primary">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <select
              className="input"
              value={selectedTimeRange}
              onChange={(e) => setSelectedTimeRange(e.target.value)}
            >
              {timeRangeOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            
            <select
              className="input"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              <option value="all">All Models</option>
              <option value="churn">Customer Churn Prediction</option>
              <option value="image">Product Image Classifier</option>
              <option value="sentiment">Sentiment Analysis</option>
            </select>
            
            <button className="btn btn-ghost">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </button>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-[#A1A1AA]">Last updated: Just now</span>
          </div>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Overall Accuracy</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">94.1%</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">+0.3% from last hour</span>
              </div>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Avg Latency</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">47ms</p>
              <div className="flex items-center mt-2">
                <TrendingDown className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">-3ms from last hour</span>
              </div>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Requests</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">42,360</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">+8% from last hour</span>
              </div>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Error Rate</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">0.3%</p>
              <div className="flex items-center mt-2">
                <span className="text-sm text-[#22C55E] font-medium">Within threshold</span>
              </div>
            </div>
            <div className="w-10 h-10 bg-[#EF4444] rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Accuracy Trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Model Accuracy</h3>
            <div className="flex items-center space-x-2">
              <span className="badge badge-success">Real-time</span>
              <span className="text-sm text-[#A1A1AA]">Last {selectedTimeRange}</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sampleMetrics.accuracy}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="time" stroke="#A1A1AA" />
                <YAxis stroke="#A1A1AA" domain={[93, 95]} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#141414', 
                    border: '1px solid #27272A', 
                    borderRadius: '8px',
                    color: '#F4F4F5'
                  }} 
                  formatter={(value) => [`${value}%`, 'Accuracy']}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#22C55E" 
                  strokeWidth={3}
                  dot={{ fill: '#22C55E', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#22C55E', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Request Volume */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Request Volume</h3>
            <span className="text-sm text-[#A1A1AA]">Requests per hour</span>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sampleMetrics.requests}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="time" stroke="#A1A1AA" />
                <YAxis stroke="#A1A1AA" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#141414', 
                    border: '1px solid #27272A', 
                    borderRadius: '8px',
                    color: '#F4F4F5'
                  }} 
                  formatter={(value) => [value, 'Requests']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#3B82F6" 
                  fill="#3B82F6" 
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Model Performance & Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Individual Model Performance */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-6">Individual Model Performance</h3>
            
            <div className="space-y-4">
              {modelPerformanceData.map((model, index) => (
                <div key={index} className="p-4 bg-[#0A0A0A] rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-[#F4F4F5]">{model.model}</h4>
                    <div className="flex items-center space-x-2">
                      <span className="badge badge-success">Active</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-[#A1A1AA]">Accuracy</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <div className="w-20 h-2 bg-[#27272A] rounded-full">
                          <div 
                            className="h-2 bg-[#22C55E] rounded-full transition-all"
                            style={{ width: `${model.accuracy}%` }}
                          ></div>
                        </div>
                        <span className="text-[#F4F4F5] font-medium">{model.accuracy}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-[#A1A1AA]">Requests</p>
                      <p className="text-[#F4F4F5] font-medium mt-1">{model.requests.toLocaleString()}</p>
                    </div>
                    
                    <div>
                      <p className="text-[#A1A1AA]">Latency</p>
                      <p className="text-[#F4F4F5] font-medium mt-1">
                        {model.latency < 1000 ? `${model.latency}ms` : `${(model.latency/1000).toFixed(1)}s`}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts & Resource Usage */}
        <div className="space-y-6">
          {/* Recent Alerts */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#F4F4F5]">Recent Alerts</h3>
              <button className="text-sm text-[#3B82F6] hover:text-[#1D4ED8]">View All</button>
            </div>
            
            <div className="space-y-3">
              {alertData.map(alert => {
                const AlertIcon = getAlertIcon(alert.type)
                const color = getAlertColor(alert.type)
                
                return (
                  <div key={alert.id} className="p-3 bg-[#0A0A0A] rounded-lg">
                    <div className="flex items-start space-x-3">
                      <AlertIcon className="w-5 h-5 mt-0.5" style={{ color }} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="text-sm font-medium text-[#F4F4F5]">{alert.title}</h4>
                          <span className={`badge ${getSeverityBadge(alert.severity)}`}>
                            {alert.severity}
                          </span>
                        </div>
                        <p className="text-sm text-[#A1A1AA] mb-2">{alert.message}</p>
                        <div className="flex items-center space-x-2 text-xs text-[#A1A1AA]">
                          <Clock className="w-3 h-3" />
                          <span>{alert.time}</span>
                          <span>•</span>
                          <span>{alert.model}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          
          {/* Resource Usage */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-4">Resource Usage</h3>
            
            <div className="space-y-4">
              {resourceUsageData.map((resource, index) => (
                <div key={index}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-[#A1A1AA]">{resource.name}</span>
                    <span className="text-[#F4F4F5]">
                      {resource.used}{resource.total < 100 ? 'GB' : '%'} / {resource.total}{resource.total < 100 ? 'GB' : '%'}
                    </span>
                  </div>
                  <div className="w-full bg-[#27272A] rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-300"
                      style={{ 
                        backgroundColor: resource.color,
                        width: `${(resource.used / resource.total) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-[#27272A]">
              <button className="btn btn-ghost text-sm w-full">
                <Settings className="w-4 h-4 mr-2" />
                Configure Thresholds
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Latency Distribution */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-[#F4F4F5]">Latency Distribution</h3>
          <div className="flex items-center space-x-2">
            <span className="badge badge-primary">Live Data</span>
          </div>
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sampleMetrics.latency}>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
              <XAxis dataKey="time" stroke="#A1A1AA" />
              <YAxis stroke="#A1A1AA" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#141414', 
                  border: '1px solid #27272A', 
                  borderRadius: '8px',
                  color: '#F4F4F5'
                }} 
                formatter={(value) => [`${value}ms`, 'Latency']}
              />
              <Bar 
                dataKey="value" 
                fill="#F59E0B" 
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Monitoring