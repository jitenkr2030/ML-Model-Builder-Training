import React from 'react'
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Cpu, 
  Database, 
  Rocket,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

// Sample data for charts
const trainingData = [
  { name: 'Mon', loss: 0.8, accuracy: 0.85 },
  { name: 'Tue', loss: 0.6, accuracy: 0.88 },
  { name: 'Wed', loss: 0.4, accuracy: 0.91 },
  { name: 'Thu', loss: 0.3, accuracy: 0.93 },
  { name: 'Fri', loss: 0.2, accuracy: 0.95 },
  { name: 'Sat', loss: 0.15, accuracy: 0.96 },
  { name: 'Sun', loss: 0.1, accuracy: 0.97 }
]

const modelUsageData = [
  { name: 'Image Classifier', value: 35, color: '#3B82F6' },
  { name: 'Text Sentiment', value: 28, color: '#22C55E' },
  { name: 'Object Detection', value: 22, color: '#F59E0B' },
  { name: 'NLP Chatbot', value: 15, color: '#EF4444' }
]

const recentModels = [
  { name: 'Customer Churn Prediction', status: 'deployed', accuracy: 94.2, endpoint: 'https://api.mlstudio.com/v1/churn' },
  { name: 'Product Image Classifier', status: 'training', accuracy: 87.8, endpoint: null },
  { name: 'Sales Forecasting', status: 'completed', accuracy: 91.5, endpoint: 'https://api.mlstudio.com/v1/forecast' },
  { name: 'Sentiment Analysis API', status: 'deployed', accuracy: 89.3, endpoint: 'https://api.mlstudio.com/v1/sentiment' }
]

const recentActivity = [
  { type: 'deployment', message: 'Customer Churn Prediction deployed to production', time: '2 minutes ago', icon: Rocket },
  { type: 'training', message: 'Product Image Classifier training started', time: '15 minutes ago', icon: Cpu },
  { type: 'dataset', message: 'New dataset "Customer Reviews" uploaded', time: '1 hour ago', icon: Database },
  { type: 'model', message: 'Sentiment Analysis API reached 89.3% accuracy', time: '3 hours ago', icon: Activity },
]

function Dashboard() {
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-[#3B82F6] to-[#1D4ED8] rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Welcome back, AI Developer! 🚀</h1>
            <p className="text-lg opacity-90 mb-4">Your ML development platform is running smoothly with 12 active models</p>
            <div className="flex space-x-4">
              <button className="bg-white text-[#3B82F6] px-6 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
                Create New Model
              </button>
              <button className="border border-white text-white px-6 py-3 rounded-lg font-medium hover:bg-white hover:text-[#3B82F6] transition-colors">
                View Tutorials
              </button>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="w-32 h-32 bg-white/10 rounded-2xl flex items-center justify-center">
              <Activity className="w-16 h-16 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Models</p>
              <p className="text-3xl font-bold text-[#F4F4F5] mt-2">12</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">+20% from last month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-[#3B82F6] rounded-xl flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Training Hours</p>
              <p className="text-3xl font-bold text-[#F4F4F5] mt-2">156</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">89% of monthly quota</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-[#22C55E] rounded-xl flex items-center justify-center">
              <Cpu className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">API Requests</p>
              <p className="text-3xl font-bold text-[#F4F4F5] mt-2">1.2M</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">+15% this week</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-[#F59E0B] rounded-xl flex items-center justify-center">
              <Database className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Revenue</p>
              <p className="text-3xl font-bold text-[#F4F4F5] mt-2">$8.4K</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
                <span className="text-sm text-[#22C55E] font-medium">+23% this month</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-[#EF4444] rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Training Progress Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Training Performance</h3>
            <div className="flex items-center space-x-2">
              <span className="badge badge-success">Live Data</span>
              <span className="badge badge-primary">Last 7 days</span>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trainingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="name" stroke="#A1A1AA" />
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
                  name="Loss"
                />
                <Area 
                  type="monotone" 
                  dataKey="accuracy" 
                  stroke="#22C55E" 
                  fill="#22C55E" 
                  fillOpacity={0.2}
                  name="Accuracy"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Model Usage Distribution */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Model Usage Distribution</h3>
            <span className="text-sm text-[#A1A1AA]">This month</span>
          </div>
          <div className="h-80 flex items-center">
            <div className="w-1/2">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={modelUsageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {modelUsageData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#141414', 
                      border: '1px solid #27272A', 
                      borderRadius: '8px',
                      color: '#F4F4F5'
                    }} 
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-1/2 space-y-3">
              {modelUsageData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-[#F4F4F5]">{item.name}</span>
                  </div>
                  <span className="text-sm text-[#A1A1AA]">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Models & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Models */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Recent Models</h3>
            <button className="text-sm text-[#3B82F6] hover:text-[#1D4ED8]">View All</button>
          </div>
          <div className="space-y-4">
            {recentModels.map((model, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-[#F4F4F5] mb-1">{model.name}</h4>
                  <div className="flex items-center space-x-3">
                    <span className={`badge ${
                      model.status === 'deployed' ? 'badge-success' : 
                      model.status === 'training' ? 'badge-warning' : 'badge-primary'
                    }`}>
                      {model.status}
                    </span>
                    <span className="text-xs text-[#A1A1AA]">{model.accuracy}% accuracy</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5]">
                    <Activity className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Recent Activity</h3>
            <button className="text-sm text-[#3B82F6] hover:text-[#1D4ED8]">View All</button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => {
              const Icon = activity.icon
              return (
                <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-[#0A0A0A] transition-colors">
                  <div className="w-8 h-8 bg-[#27272A] rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="w-4 h-4 text-[#A1A1AA]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[#F4F4F5]">{activity.message}</p>
                    <div className="flex items-center mt-1">
                      <Clock className="w-3 h-3 text-[#A1A1AA] mr-1" />
                      <span className="text-xs text-[#A1A1AA]">{activity.time}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard