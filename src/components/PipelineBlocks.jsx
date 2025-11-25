import React from 'react'
import { 
  Database, 
  Filter, 
  Brain, 
  Cpu, 
  Rocket,
  BarChart3,
  GitBranch,
  Zap,
  Upload,
  Download,
  Settings,
  Eye,
  Layers
} from 'lucide-react'

function PipelineBlocks({ onAddNode }) {
  const blockCategories = [
    {
      title: 'Data Input',
      blocks: [
        { type: 'dataset', label: 'CSV Dataset', icon: Database, color: '#3B82F6' },
        { type: 'dataset', label: 'Image Folder', icon: Upload, color: '#3B82F6' },
        { type: 'dataset', label: 'API Source', icon: Download, color: '#3B82F6' },
      ]
    },
    {
      title: 'Preprocessing',
      blocks: [
        { type: 'preprocessing', label: 'Data Cleaning', icon: Filter, color: '#22C55E' },
        { type: 'preprocessing', label: 'Feature Engineering', icon: GitBranch, color: '#22C55E' },
        { type: 'preprocessing', label: 'Normalization', icon: Zap, color: '#22C55E' },
      ]
    },
    {
      title: 'Models',
      blocks: [
        { type: 'model', label: 'Random Forest', icon: BarChart3, color: '#F59E0B' },
        { type: 'model', label: 'Neural Network', icon: Brain, color: '#F59E0B' },
        { type: 'model', label: 'XGBoost', icon: Layers, color: '#F59E0B' },
      ]
    },
    {
      title: 'Training',
      blocks: [
        { type: 'training', label: 'Cross Validation', icon: Eye, color: '#EF4444' },
        { type: 'training', label: 'Hyperparameter Tune', icon: Settings, color: '#EF4444' },
        { type: 'training', label: 'Model Evaluation', icon: Cpu, color: '#EF4444' },
      ]
    },
    {
      title: 'Deployment',
      blocks: [
        { type: 'deployment', label: 'REST API', icon: Rocket, color: '#8B5CF6' },
        { type: 'deployment', label: 'WebSocket', icon: Rocket, color: '#8B5CF6' },
        { type: 'deployment', label: 'Batch Processing', icon: Rocket, color: '#8B5CF6' },
      ]
    }
  ]

  return (
    <div className="space-y-6">
      {blockCategories.map((category, categoryIndex) => (
        <div key={categoryIndex}>
          <h4 className="text-sm font-semibold text-[#F4F4F5] mb-3">{category.title}</h4>
          <div className="space-y-2">
            {category.blocks.map((block, blockIndex) => {
              const Icon = block.icon
              
              return (
                <div
                  key={blockIndex}
                  className="group flex items-center p-3 rounded-lg bg-[#0A0A0A] hover:bg-[#27272A] cursor-pointer transition-all duration-200 border border-transparent hover:border-[#3B82F6] hover:shadow-glow-primary"
                  onClick={() => onAddNode(block.type)}
                >
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center mr-3 transition-colors"
                    style={{ 
                      backgroundColor: `${block.color}20`,
                      border: `1px solid ${block.color}40`
                    }}
                  >
                    <Icon className="w-4 h-4" style={{ color: block.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#F4F4F5] group-hover:text-[#F4F4F5]">
                      {block.label}
                    </p>
                    <p className="text-xs text-[#A1A1AA] capitalize">{block.type}</p>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-6 h-6 rounded-full bg-[#3B82F6] flex items-center justify-center">
                      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export default PipelineBlocks