import React, { useState } from 'react'
import { 
  Upload, 
  Download, 
  Search, 
  Filter, 
  MoreVertical,
  Database,
  FileText,
  Image,
  Video,
  Music,
  Globe,
  Eye,
  Edit,
  Trash2,
  Share2,
  Star,
  Calendar,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import classNames from 'classnames'

// Sample datasets
const sampleDatasets = [
  {
    id: '1',
    name: 'Customer Reviews Dataset',
    type: 'text',
    size: '156 MB',
    rows: '45,230',
    columns: '12',
    lastModified: '2024-01-15',
    tags: ['nlp', 'sentiment', 'customer-feedback'],
    quality: 98,
    status: 'ready',
    source: 'internal',
    description: 'Customer reviews for sentiment analysis with labeled sentiments'
  },
  {
    id: '2',
    name: 'Product Images Dataset',
    type: 'image',
    size: '2.4 GB',
    rows: '12,456',
    columns: null,
    lastModified: '2024-01-14',
    tags: ['computer-vision', 'classification', 'products'],
    quality: 95,
    status: 'processing',
    source: 'upload',
    description: 'Product images for e-commerce classification'
  },
  {
    id: '3',
    name: 'Sales Time Series',
    type: 'csv',
    size: '23 MB',
    rows: '234,567',
    columns: '8',
    lastModified: '2024-01-12',
    tags: ['time-series', 'forecasting', 'sales'],
    quality: 97,
    status: 'ready',
    source: 'api',
    description: 'Daily sales data for forecasting models'
  },
  {
    id: '4',
    name: 'Video Activity Dataset',
    type: 'video',
    size: '8.7 GB',
    rows: '1,234',
    columns: null,
    lastModified: '2024-01-10',
    tags: ['computer-vision', 'action-recognition', 'videos'],
    quality: 89,
    status: 'needs-cleaning',
    source: 'upload',
    description: 'Video clips for human activity recognition'
  },
  {
    id: '5',
    name: 'Audio Commands',
    type: 'audio',
    size: '1.2 GB',
    rows: '8,756',
    columns: null,
    lastModified: '2024-01-08',
    tags: ['audio', 'speech-recognition', 'commands'],
    quality: 92,
    status: 'ready',
    source: 'marketplace',
    description: 'Voice commands dataset for speech recognition'
  }
]

function DatasetManager() {
  const [datasets, setDatasets] = useState(sampleDatasets)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState('all')
  const [selectedDatasets, setSelectedDatasets] = useState([])
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [showUploadModal, setShowUploadModal] = useState(false)

  const datasetTypes = [
    { id: 'all', name: 'All Types', icon: Database, count: datasets.length },
    { id: 'csv', name: 'CSV', icon: FileText, count: datasets.filter(d => d.type === 'csv').length },
    { id: 'text', name: 'Text', icon: FileText, count: datasets.filter(d => d.type === 'text').length },
    { id: 'image', name: 'Images', icon: Image, count: datasets.filter(d => d.type === 'image').length },
    { id: 'video', name: 'Videos', icon: Video, count: datasets.filter(d => d.type === 'video').length },
    { id: 'audio', name: 'Audio', icon: Music, count: datasets.filter(d => d.type === 'audio').length },
  ]

  const getStatusBadge = (status) => {
    const badges = {
      ready: { class: 'badge-success', icon: CheckCircle, text: 'Ready' },
      processing: { class: 'badge-warning', icon: AlertTriangle, text: 'Processing' },
      'needs-cleaning': { class: 'badge-error', icon: AlertTriangle, text: 'Needs Cleaning' },
    }
    const badge = badges[status]
    const Icon = badge.icon
    return (
      <span className={`badge ${badge.class}`}>
        <Icon className="w-3 h-3 mr-1" />
        {badge.text}
      </span>
    )
  }

  const getTypeIcon = (type) => {
    const icons = {
      csv: FileText,
      text: FileText,
      image: Image,
      video: Video,
      audio: Music,
    }
    return icons[type] || Database
  }

  const getQualityColor = (quality) => {
    if (quality >= 95) return '#22C55E'
    if (quality >= 85) return '#F59E0B'
    return '#EF4444'
  }

  const filteredDatasets = datasets.filter(dataset => {
    const matchesSearch = dataset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dataset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = selectedType === 'all' || dataset.type === selectedType
    return matchesSearch && matchesType
  })

  const toggleDatasetSelection = (datasetId) => {
    setSelectedDatasets(prev => 
      prev.includes(datasetId) 
        ? prev.filter(id => id !== datasetId)
        : [...prev, datasetId]
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Dataset Manager</h1>
          <p className="text-[#A1A1AA]">Upload, manage, and process your ML datasets</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            className="btn btn-secondary"
            onClick={() => setShowUploadModal(true)}
          >
            <Upload className="w-4 h-4 mr-2" />
            Upload Dataset
          </button>
          <button className="btn btn-ghost">
            <Download className="w-4 h-4 mr-2" />
            Import from Cloud
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Datasets</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{datasets.length}</p>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <Database className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Size</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">12.5 GB</p>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Ready to Use</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {datasets.filter(d => d.status === 'ready').length}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Avg Quality</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {Math.round(datasets.reduce((sum, d) => sum + d.quality, 0) / datasets.length)}%
              </p>
            </div>
            <div className="w-10 h-10 bg-[#EF4444] rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#A1A1AA]" />
              <input
                type="text"
                placeholder="Search datasets..."
                className="input pl-10 pr-4 w-80"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Type Filter */}
            <select
              className="input w-48"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              {datasetTypes.map(type => (
                <option key={type.id} value={type.id}>
                  {type.name} ({type.count})
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Bulk Actions */}
            {selectedDatasets.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-[#A1A1AA]">
                  {selectedDatasets.length} selected
                </span>
                <button className="btn btn-ghost text-sm">
                  <Share2 className="w-4 h-4 mr-1" />
                  Share
                </button>
                <button className="btn btn-ghost text-sm">
                  <Download className="w-4 h-4 mr-1" />
                  Export
                </button>
                <button className="btn btn-ghost text-sm text-[#EF4444]">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </button>
              </div>
            )}
            
            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#0A0A0A] rounded-lg p-1">
              <button
                className={classNames(
                  'px-3 py-2 rounded-md text-sm transition-colors',
                  viewMode === 'grid' ? 'bg-[#3B82F6] text-white' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                )}
                onClick={() => setViewMode('grid')}
              >
                Grid
              </button>
              <button
                className={classNames(
                  'px-3 py-2 rounded-md text-sm transition-colors',
                  viewMode === 'list' ? 'bg-[#3B82F6] text-white' : 'text-[#A1A1AA] hover:text-[#F4F4F5]'
                )}
                onClick={() => setViewMode('list')}
              >
                List
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dataset Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDatasets.map(dataset => {
            const TypeIcon = getTypeIcon(dataset.type)
            const isSelected = selectedDatasets.includes(dataset.id)
            
            return (
              <div
                key={dataset.id}
                className={classNames(
                  'card cursor-pointer transition-all duration-200',
                  isSelected && 'ring-2 ring-[#3B82F6]'
                )}
                onClick={() => toggleDatasetSelection(dataset.id)}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#27272A] rounded-lg flex items-center justify-center">
                      <TypeIcon className="w-5 h-5 text-[#A1A1AA]" />
                    </div>
                    <div>
                      <h3 className="font-medium text-[#F4F4F5] truncate">{dataset.name}</h3>
                      <p className="text-sm text-[#A1A1AA] capitalize">{dataset.type}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                      <Star className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {/* Stats */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A1A1AA]">Size</span>
                    <span className="text-[#F4F4F5]">{dataset.size}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A1A1AA]">Rows</span>
                    <span className="text-[#F4F4F5]">{dataset.rows.toLocaleString()}</span>
                  </div>
                  {dataset.columns && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A1A1AA]">Columns</span>
                      <span className="text-[#F4F4F5]">{dataset.columns}</span>
                    </div>
                  )}
                </div>
                
                {/* Quality */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#A1A1AA]">Data Quality</span>
                    <span className="text-[#F4F4F5]">{dataset.quality}%</span>
                  </div>
                  <div className="w-full bg-[#27272A] rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-300"
                      style={{ 
                        backgroundColor: getQualityColor(dataset.quality),
                        width: `${dataset.quality}%`
                      }}
                    ></div>
                  </div>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {dataset.tags.slice(0, 3).map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-[#27272A] text-[#A1A1AA] text-xs rounded"
                    >
                      {tag}
                    </span>
                  ))}
                  {dataset.tags.length > 3 && (
                    <span className="px-2 py-1 bg-[#27272A] text-[#A1A1AA] text-xs rounded">
                      +{dataset.tags.length - 3}
                    </span>
                  )}
                </div>
                
                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-[#27272A]">
                  <div>
                    {getStatusBadge(dataset.status)}
                  </div>
                  <div className="flex items-center space-x-1">
                    <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#27272A]">
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Name</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Type</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Size</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Rows</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Quality</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Modified</th>
                  <th className="text-left py-3 px-4 font-medium text-[#F4F4F5]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDatasets.map(dataset => {
                  const TypeIcon = getTypeIcon(dataset.type)
                  const isSelected = selectedDatasets.includes(dataset.id)
                  
                  return (
                    <tr
                      key={dataset.id}
                      className={classNames(
                        'border-b border-[#27272A] hover:bg-[#0A0A0A] cursor-pointer',
                        isSelected && 'bg-[#3B82F6]/10'
                      )}
                      onClick={() => toggleDatasetSelection(dataset.id)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <TypeIcon className="w-5 h-5 text-[#A1A1AA]" />
                          <div>
                            <p className="font-medium text-[#F4F4F5]">{dataset.name}</p>
                            <p className="text-sm text-[#A1A1AA]">{dataset.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-[#27272A] text-[#A1A1AA] text-sm rounded capitalize">
                          {dataset.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#F4F4F5]">{dataset.size}</td>
                      <td className="py-3 px-4 text-[#F4F4F5]">{dataset.rows}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-12 h-2 bg-[#27272A] rounded-full"
                            style={{ 
                              background: `linear-gradient(to right, ${getQualityColor(dataset.quality)} ${dataset.quality}%, #27272A ${dataset.quality}%)`
                            }}
                          ></div>
                          <span className="text-sm text-[#F4F4F5]">{dataset.quality}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {getStatusBadge(dataset.status)}
                      </td>
                      <td className="py-3 px-4 text-[#A1A1AA]">
                        {new Date(dataset.lastModified).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5]">
                            <Share2 className="w-4 h-4" />
                          </button>
                          <button className="p-1 text-[#A1A1AA] hover:text-[#EF4444]">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#141414] rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#F4F4F5]">Upload Dataset</h2>
              <button 
                className="text-[#A1A1AA] hover:text-[#F4F4F5]"
                onClick={() => setShowUploadModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Upload Area */}
              <div className="border-2 border-dashed border-[#27272A] rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 text-[#A1A1AA] mx-auto mb-4" />
                <p className="text-[#F4F4F5] mb-2">Drag and drop files here, or click to select</p>
                <p className="text-[#A1A1AA] text-sm mb-4">Supports CSV, JSON, TXT, images, audio, video</p>
                <button className="btn btn-primary">Choose Files</button>
              </div>
              
              {/* Dataset Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Dataset Name
                  </label>
                  <input 
                    type="text" 
                    className="input w-full"
                    placeholder="Enter dataset name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Category
                  </label>
                  <select className="input w-full">
                    <option>Computer Vision</option>
                    <option>Natural Language Processing</option>
                    <option>Time Series</option>
                    <option>Tabular Data</option>
                    <option>Audio</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Description
                </label>
                <textarea 
                  className="input w-full h-24"
                  placeholder="Describe your dataset..."
                ></textarea>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Tags (comma-separated)
                </label>
                <input 
                  type="text" 
                  className="input w-full"
                  placeholder="nlp, sentiment, reviews"
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button 
                  className="btn btn-ghost"
                  onClick={() => setShowUploadModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setShowUploadModal(false)
                    // Handle upload
                  }}
                >
                  Upload Dataset
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DatasetManager