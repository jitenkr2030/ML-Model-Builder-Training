import React from 'react'
import { 
  Database, 
  Filter, 
  Brain, 
  Cpu, 
  Rocket,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle
} from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function PipelineNode({ node, isSelected, onSelect, onUpdate }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: node.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const getNodeIcon = (type) => {
    const iconMap = {
      dataset: Database,
      preprocessing: Filter,
      model: Brain,
      training: Cpu,
      deployment: Rocket,
    }
    return iconMap[type] || Database
  }

  const getNodeColor = (type) => {
    const colorMap = {
      dataset: '#3B82F6',
      preprocessing: '#22C55E',
      model: '#F59E0B',
      training: '#EF4444',
      deployment: '#8B5CF6',
    }
    return colorMap[type] || '#A1A1AA'
  }

  const getNodeStatus = () => {
    // Simulated status based on node position and time
    const statuses = ['completed', 'running', 'pending', 'error']
    return statuses[node.id.charCodeAt(node.id.length - 1) % statuses.length]
  }

  const Icon = getNodeIcon(node.type)
  const color = getNodeColor(node.type)
  const status = getNodeStatus()

  const getStatusIcon = () => {
    const iconMap = {
      completed: CheckCircle,
      running: Clock,
      pending: Clock,
      error: XCircle,
    }
    const StatusIcon = iconMap[status]
    return <StatusIcon className="w-4 h-4" />
  }

  const getStatusColor = () => {
    const colorMap = {
      completed: '#22C55E',
      running: '#F59E0B',
      pending: '#A1A1AA',
      error: '#EF4444',
    }
    return colorMap[status]
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`pipeline-node cursor-grab active:cursor-grabbing ${
        isSelected ? 'selected' : ''
      } ${isDragging ? 'opacity-50' : ''}`}
      onClick={() => onSelect(node.id)}
    >
      {/* Connection Points */}
      <div className="absolute -left-4 top-1/2 transform -translate-y-1/2">
        <div className="connection-point w-3 h-3 border-2 border-[#27272A] bg-[#0A0A0A] rounded-full"></div>
      </div>
      
      {/* Icon */}
      <div 
        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}20`, border: `1px solid ${color}40` }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-sm font-medium text-[#F4F4F5] truncate">{node.label}</h4>
          <div className="flex items-center space-x-1">
            {getStatusIcon()}
            <span 
              className="text-xs font-medium"
              style={{ color: getStatusColor() }}
            >
              {status}
            </span>
          </div>
        </div>
        <p className="text-xs text-[#A1A1AA] capitalize">{node.type}</p>
        
        {/* Progress Bar for Running Nodes */}
        {status === 'running' && (
          <div className="mt-2">
            <div className="w-full bg-[#27272A] rounded-full h-1">
              <div 
                className="h-1 rounded-full transition-all duration-300"
                style={{ 
                  backgroundColor: color,
                  width: '65%'
                }}
              ></div>
            </div>
            <span className="text-xs text-[#A1A1AA] mt-1">65% complete</span>
          </div>
        )}
      </div>
      
      {/* Drag Handle */}
      <div className="w-4 h-4 flex flex-col justify-center items-center ml-2">
        <div className="w-1 h-1 bg-[#A1A1AA] rounded-full mb-0.5"></div>
        <div className="w-1 h-1 bg-[#A1A1AA] rounded-full mb-0.5"></div>
        <div className="w-1 h-1 bg-[#A1A1AA] rounded-full"></div>
      </div>
      
      {/* Connection Point */}
      <div className="absolute -right-4 top-1/2 transform -translate-y-1/2">
        <div className="connection-point w-3 h-3 border-2 border-[#27272A] bg-[#0A0A0A] rounded-full"></div>
      </div>
    </div>
  )
}

export default PipelineNode