import React, { useState } from 'react'
import { 
  Search, 
  Filter, 
  Star, 
  Download, 
  Play, 
  Settings, 
  Eye,
  Brain,
  Camera,
  MessageCircle,
  TrendingUp,
  Clock,
  Users,
  Zap,
  Cpu,
  HardDrive,
  Tag
} from 'lucide-react'
import classNames from 'classnames'

// Sample pretrained models
const sampleModels = [
  {
    id: '1',
    name: 'LLaMA 7B',
    type: 'Language Model',
    provider: 'Meta',
    size: '13.5 GB',
    category: 'nlp',
    downloads: 125430,
    rating: 4.8,
    accuracy: 92.3,
    description: 'Large Language Model Meta AI for text generation, completion, and conversation',
    tags: ['llm', 'text-generation', 'chat', 'reasoning'],
    license: 'Custom',
    lastUpdated: '2024-01-10',
    supportedTasks: ['Text Generation', 'Question Answering', 'Summarization', 'Code Generation'],
    systemRequirements: {
      gpu: '24GB VRAM',
      memory: '48GB RAM',
      storage: '100GB'
    }
  },
  {
    id: '2',
    name: 'YOLOv8',
    type: 'Object Detection',
    provider: 'Ultralytics',
    size: '6.2 MB',
    category: 'computer-vision',
    downloads: 892340,
    rating: 4.9,
    accuracy: 95.7,
    description: 'State-of-the-art object detection model with real-time performance',
    tags: ['object-detection', 'real-time', 'yolo', 'computer-vision'],
    license: 'Apache 2.0',
    lastUpdated: '2024-01-12',
    supportedTasks: ['Object Detection', 'Instance Segmentation', 'Object Tracking'],
    systemRequirements: {
      gpu: '8GB VRAM',
      memory: '16GB RAM',
      storage: '10GB'
    }
  },
  {
    id: '3',
    name: 'Stable Diffusion XL',
    type: 'Image Generation',
    provider: 'Stability AI',
    size: '6.9 GB',
    category: 'computer-vision',
    downloads: 456780,
    rating: 4.7,
    accuracy: 89.4,
    description: 'High-resolution image generation model with improved prompt adherence',
    tags: ['image-generation', 'diffusion', 'art', 'text-to-image'],
    license: 'CreativeML Open RAIL-M',
    lastUpdated: '2024-01-08',
    supportedTasks: ['Text-to-Image', 'Image-to-Image', 'Inpainting', 'Outpainting'],
    systemRequirements: {
      gpu: '12GB VRAM',
      memory: '32GB RAM',
      storage: '50GB'
    }
  },
  {
    id: '4',
    name: 'Whisper Large v2',
    type: 'Speech Recognition',
    provider: 'OpenAI',
    size: '1.5 GB',
    category: 'audio',
    downloads: 234560,
    rating: 4.6,
    accuracy: 91.8,
    description: 'Multilingual speech recognition model with superior accuracy',
    tags: ['speech-recognition', 'multilingual', 'audio', 'transcription'],
    license: 'Apache 2.0',
    lastUpdated: '2024-01-14',
    supportedTasks: ['Speech-to-Text', 'Language Detection', 'Speaker Diarization'],
    systemRequirements: {
      gpu: '8GB VRAM',
      memory: '16GB RAM',
      storage: '15GB'
    }
  },
  {
    id: '5',
    name: 'BERT Base',
    type: 'Text Classification',
    provider: 'Google',
    size: '440 MB',
    category: 'nlp',
    downloads: 567890,
    rating: 4.5,
    accuracy: 88.9,
    description: 'Bidirectional encoder representations for various NLP tasks',
    tags: ['nlp', 'text-classification', 'sentiment', 'bert'],
    license: 'Apache 2.0',
    lastUpdated: '2024-01-05',
    supportedTasks: ['Text Classification', 'Named Entity Recognition', 'Question Answering'],
    systemRequirements: {
      gpu: '4GB VRAM',
      memory: '8GB RAM',
      storage: '5GB'
    }
  },
  {
    id: '6',
    name: 'ResNet-50',
    type: 'Image Classification',
    provider: 'Microsoft',
    size: '98 MB',
    category: 'computer-vision',
    downloads: 1234567,
    rating: 4.4,
    accuracy: 87.3,
    description: 'Deep residual learning for image recognition with 50 layers',
    tags: ['image-classification', 'resnet', 'transfer-learning', 'computer-vision'],
    license: 'Apache 2.0',
    lastUpdated: '2024-01-03',
    supportedTasks: ['Image Classification', 'Feature Extraction', 'Transfer Learning'],
    systemRequirements: {
      gpu: '4GB VRAM',
      memory: '8GB RAM',
      storage: '2GB'
    }
  }
]

const categories = [
  { id: 'all', name: 'All Models', icon: Brain, count: sampleModels.length },
  { id: 'nlp', name: 'NLP', icon: MessageCircle, count: sampleModels.filter(m => m.category === 'nlp').length },
  { id: 'computer-vision', name: 'Computer Vision', icon: Camera, count: sampleModels.filter(m => m.category === 'computer-vision').length },
  { id: 'audio', name: 'Audio', icon: Play, count: sampleModels.filter(m => m.category === 'audio').length },
  { id: 'tabular', name: 'Tabular', icon: TrendingUp, count: 0 },
]

function PretrainedModels() {
  const [models, setModels] = useState(sampleModels)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy] = useState('popularity') // popularity, rating, date, size
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedModel, setSelectedModel] = useState(null)

  const filteredModels = models
    .filter(model => {
      const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           model.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           model.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesCategory = selectedCategory === 'all' || model.category === selectedCategory
      return matchesSearch && matchesCategory
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popularity':
          return b.downloads - a.downloads
        case 'rating':
          return b.rating - a.rating
        case 'date':
          return new Date(b.lastUpdated) - new Date(a.lastUpdated)
        case 'size':
          return parseFloat(a.size) - parseFloat(b.size)
        default:
          return 0
      }
    })

  const getCategoryIcon = (category) => {
    const categoryData = categories.find(c => c.id === category)
    return categoryData ? categoryData.icon : Brain
  }

  const formatDownloads = (downloads) => {
    if (downloads >= 1000000) {
      return `${(downloads / 1000000).toFixed(1)}M`
    }
    if (downloads >= 1000) {
      return `${(downloads / 1000).toFixed(0)}K`
    }
    return downloads.toString()
  }

  const formatSize = (size) => {
    const sizeInMB = parseFloat(size)
    if (sizeInMB >= 1000) {
      return `${(sizeInMB / 1000).toFixed(1)} GB`
    }
    return size
  }

  const openModelDetails = (model) => {
    setSelectedModel(model)
    setShowDetailsModal(true)
  }

  const downloadModel = (modelId) => {
    console.log('Downloading model:', modelId)
    // Handle model download
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Pretrained Models Hub</h1>
          <p className="text-[#A1A1AA]">Discover and download pre-trained models for fine-tuning</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn btn-ghost">
            <Settings className="w-4 h-4 mr-2" />
            My Models
          </button>
          <button className="btn btn-ghost">
            <Upload className="w-4 h-4 mr-2" />
            Upload Model
          </button>
          <button className="btn btn-primary">
            <Star className="w-4 h-4 mr-2" />
            Publish Model
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Models</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{models.length}</p>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <Brain className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Downloads</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">2.8M</p>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <Download className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <TrendingUp className="w-4 h-4 text-[#22C55E] mr-1" />
            <span className="text-sm text-[#22C55E] font-medium">+25% this month</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Categories</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">4</p>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Tag className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#A1A1AA]">Computer Vision, NLP, Audio</span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Avg Rating</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">4.6</p>
            </div>
            <div className="w-10 h-10 bg-[#EF4444] rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex items-center mt-2">
            <span className="text-sm text-[#A1A1AA]">Based on 50K+ reviews</span>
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
                placeholder="Search models..."
                className="input pl-10 pr-4 w-80"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            {/* Category Filter */}
            <select
              className="input w-48"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.count})
                </option>
              ))}
            </select>
            
            {/* Sort */}
            <select
              className="input w-48"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="date">Recently Updated</option>
              <option value="size">Smallest Size</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="btn btn-ghost">
              <Filter className="w-4 h-4 mr-2" />
              More Filters
            </button>
          </div>
        </div>
      </div>

      {/* Model Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModels.map(model => {
          const CategoryIcon = getCategoryIcon(model.category)
          
          return (
            <div key={model.id} className="card group hover:border-[#3B82F6] transition-all cursor-pointer">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-[#27272A] rounded-lg flex items-center justify-center">
                    <CategoryIcon className="w-6 h-6 text-[#A1A1AA]" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#F4F4F5] group-hover:text-[#3B82F6] transition-colors">
                      {model.name}
                    </h3>
                    <p className="text-sm text-[#A1A1AA]">{model.type}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-1">
                  <Star className="w-4 h-4 text-[#F59E0B] fill-current" />
                  <span className="text-sm text-[#F4F4F5]">{model.rating}</span>
                </div>
              </div>
              
              {/* Description */}
              <p className="text-sm text-[#A1A1AA] mb-4 line-clamp-2">
                {model.description}
              </p>
              
              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-[#A1A1AA]">Downloads</p>
                  <p className="text-[#F4F4F5] font-medium">{formatDownloads(model.downloads)}</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Size</p>
                  <p className="text-[#F4F4F5] font-medium">{formatSize(model.size)}</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Accuracy</p>
                  <p className="text-[#F4F4F5] font-medium">{model.accuracy}%</p>
                </div>
                <div>
                  <p className="text-[#A1A1AA]">Provider</p>
                  <p className="text-[#F4F4F5] font-medium">{model.provider}</p>
                </div>
              </div>
              
              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-4">
                {model.tags.slice(0, 3).map(tag => (
                  <span
                    key={tag}
                    className="px-2 py-1 bg-[#27272A] text-[#A1A1AA] text-xs rounded"
                  >
                    {tag}
                  </span>
                ))}
                {model.tags.length > 3 && (
                  <span className="px-2 py-1 bg-[#27272A] text-[#A1A1AA] text-xs rounded">
                    +{model.tags.length - 3}
                  </span>
                )}
              </div>
              
              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-[#27272A]">
                <div className="flex items-center space-x-4">
                  <span className="text-xs text-[#A1A1AA]">
                    {new Date(model.lastUpdated).toLocaleDateString()}
                  </span>
                  <span className="text-xs text-[#A1A1AA]">{model.license}</span>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button 
                    className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      openModelDetails(model)
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      // Handle favorite
                    }}
                  >
                    <Star className="w-4 h-4" />
                  </button>
                  <button 
                    className="btn btn-primary text-sm px-3 py-2"
                    onClick={(e) => {
                      e.stopPropagation()
                      downloadModel(model.id)
                    }}
                  >
                    <Download className="w-3 h-3 mr-1" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Model Details Modal */}
      {showDetailsModal && selectedModel && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#141414] rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#F4F4F5]">{selectedModel.name}</h2>
                <p className="text-[#A1A1AA]">{selectedModel.type} by {selectedModel.provider}</p>
              </div>
              <button 
                className="text-[#A1A1AA] hover:text-[#F4F4F5]"
                onClick={() => setShowDetailsModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-6">
              {/* Model Info */}
              <div className="col-span-2 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Description</h3>
                  <p className="text-[#A1A1AA]">{selectedModel.description}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Supported Tasks</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedModel.supportedTasks.map(task => (
                      <span
                        key={task}
                        className="px-3 py-1 bg-[#27272A] text-[#F4F4F5] rounded-full text-sm"
                      >
                        {task}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedModel.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-[#3B82F6]/20 text-[#3B82F6] rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* System Requirements & Actions */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">System Requirements</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Cpu className="w-5 h-5 text-[#A1A1AA]" />
                      <div>
                        <p className="text-sm text-[#A1A1AA]">GPU</p>
                        <p className="text-[#F4F4F5]">{selectedModel.systemRequirements.gpu}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <HardDrive className="w-5 h-5 text-[#A1A1AA]" />
                      <div>
                        <p className="text-sm text-[#A1A1AA]">Storage</p>
                        <p className="text-[#F4F4F5]">{selectedModel.systemRequirements.storage}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Zap className="w-5 h-5 text-[#A1A1AA]" />
                      <div>
                        <p className="text-sm text-[#A1A1AA]">Memory</p>
                        <p className="text-[#F4F4F5]">{selectedModel.systemRequirements.memory}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Quick Stats</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">Downloads</span>
                      <span className="text-[#F4F4F5]">{formatDownloads(selectedModel.downloads)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">Rating</span>
                      <span className="text-[#F4F4F5]">{selectedModel.rating}/5.0</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">Accuracy</span>
                      <span className="text-[#F4F4F5]">{selectedModel.accuracy}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">Size</span>
                      <span className="text-[#F4F4F5]">{selectedModel.size}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">License</span>
                      <span className="text-[#F4F4F5]">{selectedModel.license}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <button 
                    className="btn btn-primary w-full"
                    onClick={() => downloadModel(selectedModel.id)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Model
                  </button>
                  <button className="btn btn-secondary w-full">
                    <Play className="w-4 h-4 mr-2" />
                    Try Demo
                  </button>
                  <button className="btn btn-ghost w-full">
                    Fine-tune with My Data
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Add missing imports
import { Upload } from 'lucide-react'

export default PretrainedModels