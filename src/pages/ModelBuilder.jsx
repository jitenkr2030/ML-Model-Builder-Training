import React, { useState } from 'react'
import { 
  Database, 
  Filter, 
  Brain, 
  Cpu, 
  Rocket, 
  Plus,
  Play,
  Settings,
  Download,
  Upload,
  Save,
  Share2
} from 'lucide-react'
import { DndContext, closestCenter, useSensor, useSensors, PointerSensor } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import PipelineNode from '../components/PipelineNode'
import PipelineBlocks from '../components/PipelineBlocks'

function ModelBuilder() {
  const [pipeline, setPipeline] = useState([])
  const [selectedNode, setSelectedNode] = useState(null)
  const [isRunning, setIsRunning] = useState(false)
  const [problemType, setProblemType] = useState('classification')

  const sensors = useSensors(useSensor(PointerSensor))

  const problemTypes = [
    { id: 'classification', name: 'Classification', icon: '🎯' },
    { id: 'regression', name: 'Regression', icon: '📈' },
    { id: 'nlp', name: 'Natural Language Processing', icon: '💬' },
    { id: 'computer-vision', name: 'Computer Vision', icon: '👁️' },
    { id: 'time-series', name: 'Time Series', icon: '⏰' },
    { id: 'clustering', name: 'Clustering', icon: '🔗' }
  ]

  const pipelineTemplates = {
    classification: [
      { type: 'dataset', label: 'Load Dataset', config: { source: 'csv' } },
      { type: 'preprocessing', label: 'Clean Data', config: { missing: 'drop', duplicates: 'remove' } },
      { type: 'preprocessing', label: 'Feature Engineering', config: { normalize: true, encode: true } },
      { type: 'model', label: 'Random Forest', config: { n_estimators: 100 } },
      { type: 'training', label: 'Train Model', config: { epochs: 100 } },
      { type: 'deployment', label: 'Deploy API', config: { type: 'rest' } }
    ],
    'computer-vision': [
      { type: 'dataset', label: 'Image Dataset', config: { source: 'folder' } },
      { type: 'preprocessing', label: 'Augment Images', config: { flip: true, rotate: true } },
      { type: 'model', label: 'ResNet-50', config: { pretrained: true } },
      { type: 'training', label: 'Fine-tune', config: { learning_rate: 0.001 } },
      { type: 'deployment', label: 'Deploy Endpoint', config: { type: 'grpc' } }
    ],
    nlp: [
      { type: 'dataset', label: 'Text Corpus', config: { source: 'json' } },
      { type: 'preprocessing', label: 'Tokenize', config: { tokenizer: 'bert-base' } },
      { type: 'model', label: 'BERT Classifier', config: { model: 'bert-base-uncased' } },
      { type: 'training', label: 'Train', config: { epochs: 10 } },
      { type: 'deployment', label: 'Deploy Service', config: { type: 'websocket' } }
    ]
  }

  const handleDragStart = (event) => {
    const { active } = event
    setSelectedNode(active.id)
  }

  const handleDragEnd = (event) => {
    const { active, over } = event
    if (over && over.id !== active.id) {
      // Handle node reordering or connecting
      console.log('Node connected:', active.id, 'to', over.id)
    }
    setSelectedNode(null)
  }

  const addNodeFromPalette = (nodeType) => {
    const newNode = {
      id: `node-${Date.now()}`,
      type: nodeType,
      label: nodeType.charAt(0).toUpperCase() + nodeType.slice(1),
      config: {}
    }
    setPipeline([...pipeline, newNode])
  }

  const runPipeline = async () => {
    setIsRunning(true)
    // Simulate pipeline execution
    for (let i = 0; i < pipeline.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000))
      console.log(`Executing: ${pipeline[i].label}`)
    }
    setIsRunning(false)
  }

  const autoGeneratePipeline = () => {
    const template = pipelineTemplates[problemType] || pipelineTemplates.classification
    setPipeline(template.map((step, index) => ({
      id: `auto-${index}`,
      type: step.type,
      label: step.label,
      config: step.config
    })))
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Model Builder</h1>
          <p className="text-[#A1A1AA]">Design your ML pipeline with drag-and-drop blocks</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="btn btn-ghost">
            <Save className="w-4 h-4 mr-2" />
            Save
          </button>
          <button className="btn btn-ghost">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </button>
          <button className="btn btn-ghost">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
          <button 
            className="btn btn-primary"
            onClick={runPipeline}
            disabled={isRunning || pipeline.length === 0}
          >
            {isRunning ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Running...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Run Pipeline
              </>
            )}
          </button>
        </div>
      </div>

      {/* Problem Type Selection */}
      <div className="mb-6">
        <div className="flex items-center space-x-4 mb-4">
          <label className="text-sm font-medium text-[#F4F4F5]">Problem Type:</label>
          <select 
            value={problemType}
            onChange={(e) => setProblemType(e.target.value)}
            className="input w-64"
          >
            {problemTypes.map(type => (
              <option key={type.id} value={type.id}>
                {type.icon} {type.name}
              </option>
            ))}
          </select>
          <button 
            className="btn btn-secondary"
            onClick={autoGeneratePipeline}
          >
            <Brain className="w-4 h-4 mr-2" />
            Auto Generate
          </button>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-12 gap-6">
        {/* Block Palette */}
        <div className="col-span-3">
          <div className="glass rounded-lg p-4 sticky top-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-4">Pipeline Blocks</h3>
            
            <PipelineBlocks onAddNode={addNodeFromPalette} />
            
            {/* Quick Actions */}
            <div className="mt-6 pt-4 border-t border-[#27272A]">
              <h4 className="text-sm font-medium text-[#F4F4F5] mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <button 
                  className="w-full text-left p-3 rounded-lg bg-[#0A0A0A] hover:bg-[#27272A] transition-colors text-sm"
                  onClick={autoGeneratePipeline}
                >
                  <Brain className="w-4 h-4 inline mr-2 text-[#3B82F6]" />
                  AI Auto-Complete
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-[#0A0A0A] hover:bg-[#27272A] transition-colors text-sm">
                  <Upload className="w-4 h-4 inline mr-2 text-[#22C55E]" />
                  Import Template
                </button>
                <button className="w-full text-left p-3 rounded-lg bg-[#0A0A0A] hover:bg-[#27272A] transition-colors text-sm">
                  <Settings className="w-4 h-4 inline mr-2 text-[#F59E0B]" />
                  Pipeline Settings
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="col-span-6">
          <div className="glass rounded-lg p-6 h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#F4F4F5]">Pipeline Canvas</h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-[#A1A1AA]">Zoom: 100%</span>
                <button className="text-sm text-[#3B82F6]">Center</button>
              </div>
            </div>
            
            {pipeline.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="w-24 h-24 bg-[#27272A] rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Plus className="w-12 h-12 text-[#A1A1AA]" />
                  </div>
                  <h4 className="text-lg font-medium text-[#F4F4F5] mb-2">Start Building Your Pipeline</h4>
                  <p className="text-[#A1A1AA] mb-4">Drag blocks from the palette or auto-generate a pipeline</p>
                  <button 
                    className="btn btn-primary"
                    onClick={autoGeneratePipeline}
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Generate Sample Pipeline
                  </button>
                </div>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              >
                <div className="space-y-4">
                  {pipeline.map((node, index) => (
                    <div key={node.id} className="flex items-center">
                      {/* Connection Line */}
                      {index > 0 && (
                        <div className="w-full h-px bg-[#27272A] -mt-2"></div>
                      )}
                      
                      {/* Node */}
                      <PipelineNode
                        node={node}
                        isSelected={selectedNode === node.id}
                        onSelect={setSelectedNode}
                        onUpdate={(updatedNode) => {
                          const updated = pipeline.map(n => 
                            n.id === node.id ? updatedNode : n
                          )
                          setPipeline(updated)
                        }}
                      />
                      
                      {/* Arrow to next node */}
                      {index < pipeline.length - 1 && (
                        <div className="mx-4">
                          <div className="w-8 h-8 border-l-2 border-b-2 border-[#3B82F6] rounded-br-full"></div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </DndContext>
            )}
          </div>
        </div>

        {/* Configuration Panel */}
        <div className="col-span-3">
          <div className="glass rounded-lg p-4 sticky top-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-4">Configuration</h3>
            
            {selectedNode ? (
              <div>
                <h4 className="text-md font-medium text-[#F4F4F5] mb-3">
                  {pipeline.find(n => n.id === selectedNode)?.label}
                </h4>
                
                {/* Configuration fields based on node type */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Name
                    </label>
                    <input 
                      type="text" 
                      className="input w-full"
                      value={pipeline.find(n => n.id === selectedNode)?.label || ''}
                      onChange={(e) => {
                        const updated = pipeline.map(n => 
                          n.id === selectedNode ? { ...n, label: e.target.value } : n
                        )
                        setPipeline(updated)
                      }}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Type
                    </label>
                    <select className="input w-full">
                      <option value={pipeline.find(n => n.id === selectedNode)?.type}>
                        {pipeline.find(n => n.id === selectedNode)?.type}
                      </option>
                    </select>
                  </div>
                  
                  {/* Add more configuration fields based on node type */}
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Parameters
                    </label>
                    <textarea 
                      className="input w-full h-24"
                      placeholder="Enter configuration parameters..."
                    ></textarea>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <Settings className="w-12 h-12 text-[#A1A1AA] mx-auto mb-3" />
                <p className="text-[#A1A1AA]">Select a node to configure its parameters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ModelBuilder