import React, { useState } from 'react'
import { 
  Rocket, 
  Globe, 
  Server, 
  Monitor, 
  Settings, 
  Play, 
  Pause,
  Square,
  Code,
  Zap,
  Shield,
  Clock,
  TrendingUp,
  Users,
  ExternalLink,
  Copy,
  RefreshCw,
  AlertTriangle
} from 'lucide-react'

// Sample deployments
const sampleDeployments = [
  {
    id: '1',
    name: 'Customer Churn API',
    type: 'REST API',
    status: 'running',
    endpoint: 'https://api.mlstudio.com/v1/churn',
    version: 'v2.1.0',
    region: 'US-East-1',
    lastDeployed: '2024-01-15T10:30:00Z',
    requests: 15420,
    latency: 45,
    uptime: 99.9,
    cost: 127.50,
    instances: 3,
    modelSize: '234 MB',
    description: 'Predicts customer churn probability with 94.2% accuracy'
  },
  {
    id: '2',
    name: 'Product Image Classifier',
    type: 'WebSocket',
    status: 'running',
    endpoint: 'wss://classifier.mlstudio.com/v1/realtime',
    version: 'v1.5.2',
    region: 'EU-West-1',
    lastDeployed: '2024-01-14T14:20:00Z',
    requests: 8930,
    latency: 23,
    uptime: 98.7,
    cost: 89.30,
    instances: 2,
    modelSize: '156 MB',
    description: 'Real-time image classification for e-commerce products'
  },
  {
    id: '3',
    name: 'Sentiment Analysis Service',
    type: 'GraphQL',
    status: 'stopped',
    endpoint: 'https://graphql.mlstudio.com/v1/sentiment',
    version: 'v3.0.1',
    region: 'Asia-Pacific-1',
    lastDeployed: '2024-01-12T09:15:00Z',
    requests: 0,
    latency: 0,
    uptime: 0,
    cost: 0,
    instances: 0,
    modelSize: '89 MB',
    description: 'Multi-language sentiment analysis for social media monitoring'
  },
  {
    id: '4',
    name: 'Sales Forecasting Batch',
    type: 'Batch Processing',
    status: 'running',
    endpoint: 'batch://forecast-daily',
    version: 'v1.2.0',
    region: 'US-West-2',
    lastDeployed: '2024-01-13T16:45:00Z',
    requests: 120,
    latency: 1200,
    uptime: 97.5,
    cost: 45.20,
    instances: 1,
    modelSize: '67 MB',
    description: 'Daily sales forecasting using LSTM networks'
  }
]

function Deployment() {
  const [deployments, setDeployments] = useState(sampleDeployments)
  const [selectedDeployment, setSelectedDeployment] = useState(null)
  const [showNewDeploymentModal, setShowNewDeploymentModal] = useState(false)

  const getStatusColor = (status) => {
    const colors = {
      running: '#22C55E',
      stopped: '#A1A1AA',
      deploying: '#F59E0B',
      failed: '#EF4444',
    }
    return colors[status] || '#A1A1AA'
  }

  const getStatusBadge = (status) => {
    const badges = {
      running: 'badge-success',
      stopped: 'badge-primary',
      deploying: 'badge-warning',
      failed: 'badge-error',
    }
    return badges[status] || 'badge-primary'
  }

  const getTypeIcon = (type) => {
    const icons = {
      'REST API': Globe,
      'WebSocket': Zap,
      'GraphQL': Code,
      'Batch Processing': Server,
    }
    return icons[type] || Server
  }

  const handleStartDeployment = (id) => {
    setDeployments(deployments.map(d => 
      d.id === id ? { ...d, status: 'running' } : d
    ))
  }

  const handleStopDeployment = (id) => {
    setDeployments(deployments.map(d => 
      d.id === id ? { ...d, status: 'stopped' } : d
    ))
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Deployment Center</h1>
          <p className="text-[#A1A1AA]">Deploy and manage your trained models</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn btn-ghost">
            <Monitor className="w-4 h-4 mr-2" />
            Monitor All
          </button>
          <button 
            className="btn btn-primary"
            onClick={() => setShowNewDeploymentModal(true)}
          >
            <Rocket className="w-4 h-4 mr-2" />
            Deploy New Model
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Active Deployments</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {deployments.filter(d => d.status === 'running').length}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <Rocket className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Monthly Requests</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {deployments.reduce((sum, d) => sum + d.requests, 0).toLocaleString()}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#22C55E] font-medium">+15% from last month</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Avg Latency</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">34ms</p>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Monthly Cost</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                ${deployments.reduce((sum, d) => sum + d.cost, 0).toFixed(2)}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#EF4444] rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#A1A1AA]">Within budget</span>
          </div>
        </div>
      </div>

      {/* Deployments List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#F4F4F5]">Active Deployments</h3>
          <div className="flex items-center space-x-2">
            <button className="text-sm text-[#3B82F6] hover:text-[#1D4ED8]">
              Refresh All
            </button>
          </div>
        </div>

        {deployments.map(deployment => {
          const TypeIcon = getTypeIcon(deployment.type)
          const isSelected = selectedDeployment?.id === deployment.id
          
          return (
            <div
              key={deployment.id}
              className={`card cursor-pointer transition-all ${
                isSelected ? 'border-[#3B82F6] bg-[#3B82F6]/5' : 'hover:border-[#A1A1AA]'
              }`}
              onClick={() => setSelectedDeployment(deployment)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-[#27272A] rounded-lg flex items-center justify-center">
                    <TypeIcon className="w-6 h-6 text-[#A1A1AA]" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <h4 className="font-semibold text-[#F4F4F5]">{deployment.name}</h4>
                      <span className={`badge ${getStatusBadge(deployment.status)}`}>
                        {deployment.status}
                      </span>
                      <span className="text-xs text-[#A1A1AA]">{deployment.version}</span>
                    </div>
                    <p className="text-sm text-[#A1A1AA] mb-2">{deployment.description}</p>
                    <div className="flex items-center space-x-4 text-xs text-[#A1A1AA]">
                      <span>{deployment.type}</span>
                      <span>•</span>
                      <span>{deployment.region}</span>
                      <span>•</span>
                      <span>Deployed {new Date(deployment.lastDeployed).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {deployment.status === 'running' ? (
                    <button
                      className="p-2 text-[#EF4444] hover:text-[#F4F4F5] transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStopDeployment(deployment.id)
                      }}
                    >
                      <Pause className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      className="p-2 text-[#22C55E] hover:text-[#F4F4F5] transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleStartDeployment(deployment.id)
                      }}
                    >
                      <Play className="w-4 h-4" />
                    </button>
                  )}
                  <button className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors">
                    <Settings className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* Metrics */}
              <div className="grid grid-cols-6 gap-4 text-sm">
                <div>
                  <p className="text-[#A1A1AA]">Requests</p>
                  <p className="text-[#F4F4F5] font-medium">{deployment.requests.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Latency</p>
                  <p className="text-[#F4F4F5] font-medium">{deployment.latency}ms</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Uptime</p>
                  <p className="text-[#F4F4F5] font-medium">{deployment.uptime}%</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Cost</p>
                  <p className="text-[#F4F4F5] font-medium">${deployment.cost.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Instances</p>
                  <p className="text-[#F4F4F5] font-medium">{deployment.instances}</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Model Size</p>
                  <p className="text-[#F4F4F5] font-medium">{deployment.modelSize}</p>
                </div>
              </div>
              
              {/* Endpoint */}
              <div className="mt-4 pt-4 border-t border-[#27272A]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-[#A1A1AA]">Endpoint:</span>
                    <code className="text-xs text-[#F4F4F5] bg-[#0A0A0A] px-2 py-1 rounded font-mono">
                      {deployment.endpoint}
                    </code>
                  </div>
                  <button
                    className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      copyToClipboard(deployment.endpoint)
                    }}
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected Deployment Details */}
      {selectedDeployment && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* API Documentation */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-4">API Documentation</h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-[#F4F4F5] mb-2">Request</h4>
                <pre className="bg-[#0A0A0A] p-3 rounded-lg text-xs text-[#F4F4F5] font-mono overflow-x-auto">
{`POST ${selectedDeployment.endpoint}
Content-Type: application/json

{
  "input": "sample data"
}`}
                </pre>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-[#F4F4F5] mb-2">Response</h4>
                <pre className="bg-[#0A0A0A] p-3 rounded-lg text-xs text-[#F4F4F5] font-mono overflow-x-auto">
{`{
  "prediction": 0.847,
  "confidence": 0.94,
  "model_version": "${selectedDeployment.version}",
  "processing_time": "0.034s"
}`}
                </pre>
              </div>
              
              <div className="flex space-x-2">
                <button className="btn btn-primary text-sm">
                  Test Endpoint
                </button>
                <button className="btn btn-ghost text-sm">
                  View Full Docs
                </button>
              </div>
            </div>
          </div>
          
          {/* Performance Metrics */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-4">Performance Metrics</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-lg">
                <div>
                  <p className="text-sm text-[#A1A1AA]">Requests per minute</p>
                  <p className="text-lg font-semibold text-[#F4F4F5]">42.5</p>
                </div>
                <TrendingUp className="w-8 h-8 text-[#22C55E]" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-lg">
                <div>
                  <p className="text-sm text-[#A1A1AA]">Error rate</p>
                  <p className="text-lg font-semibold text-[#F4F4F5]">0.2%</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-[#F59E0B]" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-lg">
                <div>
                  <p className="text-sm text-[#A1A1AA]">GPU utilization</p>
                  <p className="text-lg font-semibold text-[#F4F4F5]">78%</p>
                </div>
                <Monitor className="w-8 h-8 text-[#3B82F6]" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-lg">
                <div>
                  <p className="text-sm text-[#A1A1AA]">Memory usage</p>
                  <p className="text-lg font-semibold text-[#F4F4F5]">4.2GB</p>
                </div>
                <Shield className="w-8 h-8 text-[#8B5CF6]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Deployment Modal */}
      {showNewDeploymentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#141414] rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#F4F4F5]">Deploy New Model</h2>
              <button 
                className="text-[#A1A1AA] hover:text-[#F4F4F5]"
                onClick={() => setShowNewDeploymentModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Model
                </label>
                <select className="input w-full">
                  <option>Customer Churn Prediction (Trained)</option>
                  <option>Product Image Classifier (Trained)</option>
                  <option>Sentiment Analysis API (Trained)</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Deployment Type
                  </label>
                  <select className="input w-full">
                    <option>REST API</option>
                    <option>WebSocket</option>
                    <option>GraphQL</option>
                    <option>Batch Processing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Region
                  </label>
                  <select className="input w-full">
                    <option>US-East-1</option>
                    <option>US-West-2</option>
                    <option>EU-West-1</option>
                    <option>Asia-Pacific-1</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Instance Type
                  </label>
                  <select className="input w-full">
                    <option>Small (1 vCPU, 2GB RAM)</option>
                    <option>Medium (2 vCPU, 4GB RAM)</option>
                    <option>Large (4 vCPU, 8GB RAM)</option>
                    <option>GPU (4 vCPU, 16GB RAM, 1 GPU)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Auto Scaling
                  </label>
                  <select className="input w-full">
                    <option>Disabled</option>
                    <option>Scale based on CPU (2-10 instances)</option>
                    <option>Scale based on requests (2-20 instances)</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Service Name
                </label>
                <input 
                  type="text" 
                  className="input w-full"
                  placeholder="my-model-service"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Description
                </label>
                <textarea 
                  className="input w-full h-24"
                  placeholder="Describe your deployment..."
                ></textarea>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button 
                  className="btn btn-ghost"
                  onClick={() => setShowNewDeploymentModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setShowNewDeploymentModal(false)
                    // Handle deployment
                  }}
                >
                  Deploy Model
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Deployment