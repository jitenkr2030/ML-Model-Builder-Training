import React, { useState } from 'react'
import { 
  ShoppingCart, 
  Star, 
  Download, 
  Eye, 
  Search, 
  Filter,
  TrendingUp,
  Crown,
  Zap,
  Users,
  Calendar,
  Tag,
  Heart,
  Share2,
  Package,
  DollarSign
} from 'lucide-react'

// Sample marketplace items
const sampleMarketplaceItems = [
  {
    id: '1',
    name: 'Advanced Sentiment Analyzer',
    type: 'Model',
    category: 'NLP',
    price: 49.99,
    rating: 4.8,
    downloads: 1230,
    author: 'AI Solutions Pro',
    description: 'High-accuracy sentiment analysis model supporting 15 languages with domain-specific fine-tuning',
    tags: ['nlp', 'sentiment', 'multilingual', 'classification'],
    image: '/api/placeholder/300/200',
    featured: true,
    premium: false,
    license: 'Commercial',
    lastUpdated: '2024-01-12',
    accuracy: 94.2,
    supportedLanguages: 15
  },
  {
    id: '2',
    name: 'E-commerce Product Dataset',
    type: 'Dataset',
    category: 'Computer Vision',
    price: 99.99,
    rating: 4.9,
    downloads: 567,
    author: 'VisionData Corp',
    description: 'Comprehensive dataset of 100K+ product images with annotations for e-commerce classification',
    tags: ['computer-vision', 'ecommerce', 'images', 'classification'],
    image: '/api/placeholder/300/200',
    featured: false,
    premium: true,
    license: 'Commercial',
    lastUpdated: '2024-01-10',
    images: 100000,
    annotations: 'Bounding boxes, categories'
  },
  {
    id: '3',
    name: 'Financial Time Series Predictor',
    type: 'Model',
    category: 'Time Series',
    price: 79.99,
    rating: 4.6,
    downloads: 890,
    author: 'QuantAI Labs',
    description: 'LSTM-based model for stock price prediction with technical indicator integration',
    tags: ['time-series', 'finance', 'lstm', 'prediction'],
    image: '/api/placeholder/300/200',
    featured: true,
    premium: false,
    license: 'Commercial',
    lastUpdated: '2024-01-08',
    accuracy: 87.3,
    timeframe: 'Multiple timeframes'
  },
  {
    id: '4',
    name: 'ChatGPT Training Template',
    type: 'Template',
    category: 'NLP',
    price: 0,
    rating: 4.5,
    downloads: 2340,
    author: 'Open Source ML',
    description: 'Complete training pipeline template for fine-tuning language models using LoRA',
    tags: ['nlp', 'llm', 'training', 'template', 'lora'],
    image: '/api/placeholder/300/200',
    featured: false,
    premium: false,
    license: 'MIT',
    lastUpdated: '2024-01-14',
    frameworks: ['PyTorch', 'HuggingFace'],
    free: true
  },
  {
    id: '5',
    name: 'Healthcare Image Classifier',
    type: 'Model',
    category: 'Computer Vision',
    price: 149.99,
    rating: 4.7,
    downloads: 445,
    author: 'MedAI Solutions',
    description: 'Medical image classification model for X-ray analysis with 96% accuracy',
    tags: ['computer-vision', 'healthcare', 'medical', 'x-ray'],
    image: '/api/placeholder/300/200',
    featured: false,
    premium: true,
    license: 'Commercial',
    lastUpdated: '2024-01-05',
    accuracy: 96.1,
    certification: 'FDA approved'
  },
  {
    id: '6',
    name: 'Social Media Sentiment Dataset',
    type: 'Dataset',
    category: 'NLP',
    price: 29.99,
    rating: 4.4,
    downloads: 1156,
    author: 'Social Data Labs',
    description: '2M labeled social media posts for sentiment analysis across multiple platforms',
    tags: ['nlp', 'sentiment', 'social-media', 'dataset'],
    image: '/api/placeholder/300/200',
    featured: false,
    premium: false,
    license: 'Commercial',
    lastUpdated: '2024-01-11',
    records: 2000000,
    platforms: ['Twitter', 'Facebook', 'Instagram']
  }
]

const categories = [
  { id: 'all', name: 'All Categories', count: sampleMarketplaceItems.length },
  { id: 'nlp', name: 'NLP', count: sampleMarketplaceItems.filter(i => i.category === 'NLP').length },
  { id: 'computer-vision', name: 'Computer Vision', count: sampleMarketplaceItems.filter(i => i.category === 'Computer Vision').length },
  { id: 'time-series', name: 'Time Series', count: sampleMarketplaceItems.filter(i => i.category === 'Time Series').length },
]

const types = [
  { id: 'all', name: 'All Types', icon: Package },
  { id: 'model', name: 'Models', icon: Zap },
  { id: 'dataset', name: 'Datasets', icon: Calendar },
  { id: 'template', name: 'Templates', icon: Star },
]

function Marketplace() {
  const [items, setItems] = useState(sampleMarketplaceItems)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedType, setSelectedType] = useState('all')
  const [sortBy, setSortBy] = useState('popularity')
  const [priceFilter, setPriceFilter] = useState('all') // all, free, paid
  const [selectedItem, setSelectedItem] = useState(null)
  const [showItemModal, setShowItemModal] = useState(false)

  const filteredItems = items
    .filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesCategory = selectedCategory === 'all' || item.category.toLowerCase().replace(' ', '-') === selectedCategory
      const matchesType = selectedType === 'all' || item.type.toLowerCase() === selectedType
      const matchesPrice = priceFilter === 'all' || 
                          (priceFilter === 'free' && item.price === 0) ||
                          (priceFilter === 'paid' && item.price > 0)
      return matchesSearch && matchesCategory && matchesType && matchesPrice
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'popularity':
          return b.downloads - a.downloads
        case 'rating':
          return b.rating - a.rating
        case 'price-low':
          return a.price - b.price
        case 'price-high':
          return b.price - a.price
        case 'newest':
          return new Date(b.lastUpdated) - new Date(a.lastUpdated)
        default:
          return 0
      }
    })

  const getTypeIcon = (type) => {
    const icons = {
      Model: Zap,
      Dataset: Calendar,
      Template: Star,
    }
    return icons[type] || Package
  }

  const getTypeColor = (type) => {
    const colors = {
      Model: '#3B82F6',
      Dataset: '#22C55E',
      Template: '#F59E0B',
    }
    return colors[type] || '#A1A1AA'
  }

  const formatPrice = (price) => {
    return price === 0 ? 'Free' : `$${price}`
  }

  const openItemDetails = (item) => {
    setSelectedItem(item)
    setShowItemModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">AI Marketplace</h1>
          <p className="text-[#A1A1AA]">Discover, buy, and sell AI models, datasets, and templates</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn btn-ghost">
            <Star className="w-4 h-4 mr-2" />
            My Purchases
          </button>
          <button className="btn btn-primary">
            <Package className="w-4 h-4 mr-2" />
            Sell on Marketplace
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Items</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{items.length}</p>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Free Items</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {items.filter(i => i.price === 0).length}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Downloads</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {items.reduce((sum, i) => sum + i.downloads, 0).toLocaleString()}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Download className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Avg Rating</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {(items.reduce((sum, i) => sum + i.rating, 0) / items.length).toFixed(1)}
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
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[#A1A1AA]" />
            <input
              type="text"
              placeholder="Search models, datasets, templates..."
              className="input pl-10 pr-4 w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          {/* Filters */}
          <div className="flex items-center space-x-4">
            <select
              className="input"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.count})
                </option>
              ))}
            </select>
            
            <select
              className="input"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              {types.map(type => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            
            <select
              className="input"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
            >
              <option value="all">All Prices</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Only</option>
            </select>
            
            <select
              className="input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="popularity">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Featured Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#F4F4F5]">Featured Items</h3>
          <div className="flex items-center space-x-2">
            <Crown className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-sm text-[#A1A1AA]">Editor's picks</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.filter(item => item.featured).map(item => {
            const TypeIcon = getTypeIcon(item.type)
            const typeColor = getTypeColor(item.type)
            
            return (
              <div
                key={item.id}
                className="card group cursor-pointer hover:border-[#3B82F6] transition-all"
                onClick={() => openItemDetails(item)}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${typeColor}20`, border: `1px solid ${typeColor}40` }}
                    >
                      <TypeIcon className="w-5 h-5" style={{ color: typeColor }} />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="badge badge-primary">{item.type}</span>
                        {item.premium && <Crown className="w-4 h-4 text-[#F59E0B]" />}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-[#F59E0B] fill-current" />
                    <span className="text-sm text-[#F4F4F5]">{item.rating}</span>
                  </div>
                </div>
                
                {/* Content */}
                <h4 className="font-semibold text-[#F4F4F5] group-hover:text-[#3B82F6] transition-colors mb-2">
                  {item.name}
                </h4>
                
                <p className="text-sm text-[#A1A1AA] mb-4 line-clamp-2">
                  {item.description}
                </p>
                
                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-[#A1A1AA]">Downloads</p>
                    <p className="text-[#F4F4F5] font-medium">{item.downloads.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-[#A1A1AA]">Price</p>
                    <p className="text-[#F4F4F5] font-medium">{formatPrice(item.price)}</p>
                  </div>
                </div>
                
                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-4">
                  {item.tags.slice(0, 3).map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-[#27272A] text-[#A1A1AA] text-xs rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                {/* Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-[#27272A]">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-[#27272A] rounded-full flex items-center justify-center">
                      <span className="text-xs text-[#F4F4F5] font-medium">
                        {item.author.charAt(0)}
                      </span>
                    </div>
                    <span className="text-xs text-[#A1A1AA]">{item.author}</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button 
                      className="p-1 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        // Handle favorite
                      }}
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                    <button className="btn btn-primary text-sm px-3 py-1">
                      {item.price === 0 ? 'Download' : 'Buy'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* All Items */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#F4F4F5]">
            All Items ({filteredItems.length})
          </h3>
          <span className="text-sm text-[#A1A1AA]">
            Showing {filteredItems.length} of {items.length} items
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map(item => {
            const TypeIcon = getTypeIcon(item.type)
            const typeColor = getTypeColor(item.type)
            
            return (
              <div
                key={item.id}
                className="card group cursor-pointer hover:border-[#A1A1AA] transition-all"
                onClick={() => openItemDetails(item)}
              >
                {/* Similar structure to featured items but without featured styling */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${typeColor}20`, border: `1px solid ${typeColor}40` }}
                    >
                      <TypeIcon className="w-4 h-4" style={{ color: typeColor }} />
                    </div>
                    <div className="text-xs text-[#A1A1AA]">{item.type}</div>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 text-[#F59E0B] fill-current" />
                    <span className="text-xs text-[#F4F4F5]">{item.rating}</span>
                  </div>
                </div>
                
                <h4 className="font-medium text-[#F4F4F5] mb-2 line-clamp-1">
                  {item.name}
                </h4>
                
                <p className="text-sm text-[#A1A1AA] mb-3 line-clamp-2">
                  {item.description}
                </p>
                
                <div className="flex items-center justify-between text-sm mb-3">
                  <span className="text-[#F4F4F5]">{formatPrice(item.price)}</span>
                  <span className="text-[#A1A1AA]">{item.downloads.toLocaleString()} downloads</span>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-[#27272A]">
                  <span className="text-xs text-[#A1A1AA]">{item.author}</span>
                  <button className="btn btn-primary text-xs px-2 py-1">
                    {item.price === 0 ? 'Download' : 'Buy'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Item Details Modal */}
      {showItemModal && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#141414] rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#F4F4F5]">{selectedItem.name}</h2>
                <p className="text-[#A1A1AA]">{selectedItem.type} by {selectedItem.author}</p>
              </div>
              <button 
                className="text-[#A1A1AA] hover:text-[#F4F4F5]"
                onClick={() => setShowItemModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="grid grid-cols-3 gap-6">
              {/* Item Details */}
              <div className="col-span-2 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Description</h3>
                  <p className="text-[#A1A1AA]">{selectedItem.description}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-[#3B82F6]/20 text-[#3B82F6] rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-[#F4F4F5] mb-3">Specifications</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">Category</span>
                      <span className="text-[#F4F4F5]">{selectedItem.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">License</span>
                      <span className="text-[#F4F4F5]">{selectedItem.license}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A1A1AA]">Last Updated</span>
                      <span className="text-[#F4F4F5]">
                        {new Date(selectedItem.lastUpdated).toLocaleDateString()}
                      </span>
                    </div>
                    {selectedItem.accuracy && (
                      <div className="flex justify-between">
                        <span className="text-[#A1A1AA]">Accuracy</span>
                        <span className="text-[#F4F4F5]">{selectedItem.accuracy}%</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Purchase Info */}
              <div className="space-y-6">
                <div className="text-center p-6 bg-[#0A0A0A] rounded-lg">
                  <div className="text-3xl font-bold text-[#F4F4F5] mb-2">
                    {formatPrice(selectedItem.price)}
                  </div>
                  <div className="flex items-center justify-center space-x-1 mb-4">
                    <Star className="w-4 h-4 text-[#F59E0B] fill-current" />
                    <span className="text-[#F4F4F5]">{selectedItem.rating}</span>
                    <span className="text-[#A1A1AA]">({selectedItem.downloads} downloads)</span>
                  </div>
                  
                  <button className="btn btn-primary w-full mb-3">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {selectedItem.price === 0 ? 'Download Free' : 'Buy Now'}
                  </button>
                  
                  <div className="flex space-x-2">
                    <button className="btn btn-ghost flex-1 text-sm">
                      <Eye className="w-3 h-3 mr-1" />
                      Preview
                    </button>
                    <button className="btn btn-ghost flex-1 text-sm">
                      <Share2 className="w-3 h-3 mr-1" />
                      Share
                    </button>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-semibold text-[#F4F4F5] mb-3">Author</h4>
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-[#27272A] rounded-full flex items-center justify-center">
                      <span className="text-[#F4F4F5] font-medium">
                        {selectedItem.author.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-[#F4F4F5] font-medium">{selectedItem.author}</p>
                      <p className="text-xs text-[#A1A1AA]">Verified Seller</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Marketplace