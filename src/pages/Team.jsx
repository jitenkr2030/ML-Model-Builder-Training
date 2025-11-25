import React, { useState } from 'react'
import { 
  Users, 
  UserPlus, 
  Mail, 
  Settings, 
  Shield, 
  Calendar,
  Activity,
  MessageSquare,
  Crown,
  Clock,
  CheckCircle,
  XCircle,
  MoreVertical,
  Edit,
  Trash2
} from 'lucide-react'

// Sample team data
const teamMembers = [
  {
    id: '1',
    name: 'Sarah Chen',
    email: 'sarah.chen@company.com',
    role: 'Admin',
    status: 'active',
    joinedAt: '2023-06-15',
    lastActive: '2024-01-15T10:30:00Z',
    projects: 12,
    models: 8,
    avatar: 'SC'
  },
  {
    id: '2',
    name: 'Marcus Johnson',
    email: 'marcus.johnson@company.com',
    role: 'Developer',
    status: 'active',
    joinedAt: '2023-08-22',
    lastActive: '2024-01-14T16:45:00Z',
    projects: 6,
    models: 4,
    avatar: 'MJ'
  },
  {
    id: '3',
    name: 'Elena Rodriguez',
    email: 'elena.rodriguez@company.com',
    role: 'Developer',
    status: 'active',
    joinedAt: '2023-09-10',
    lastActive: '2024-01-13T09:20:00Z',
    projects: 8,
    models: 6,
    avatar: 'ER'
  },
  {
    id: '4',
    name: 'David Kim',
    email: 'david.kim@company.com',
    role: 'Viewer',
    status: 'pending',
    joinedAt: '2024-01-12',
    lastActive: null,
    projects: 0,
    models: 0,
    avatar: 'DK'
  }
]

const recentActivity = [
  {
    id: '1',
    user: 'Sarah Chen',
    action: 'deployed a new model',
    target: 'Customer Churn Prediction v2.1',
    timestamp: '2024-01-15T10:30:00Z',
    type: 'deployment'
  },
  {
    id: '2',
    user: 'Marcus Johnson',
    action: 'created a new dataset',
    target: 'Product Images Q4 2023',
    timestamp: '2024-01-14T16:45:00Z',
    type: 'dataset'
  },
  {
    id: '3',
    user: 'Elena Rodriguez',
    action: 'started training',
    target: 'Sentiment Analysis Model',
    timestamp: '2024-01-13T14:20:00Z',
    type: 'training'
  }
]

const teamSettings = {
  permissions: {
    'Admin': ['create_projects', 'manage_team', 'delete_resources', 'view_analytics', 'manage_billing'],
    'Developer': ['create_projects', 'manage_datasets', 'train_models', 'deploy_models'],
    'Viewer': ['view_projects', 'view_datasets', 'view_models']
  },
  integrations: {
    github: { connected: true, username: 'company-org' },
    slack: { connected: false, webhook: null },
    jira: { connected: true, project: 'ML-123' }
  }
}

function Team() {
  const [team, setTeam] = useState(teamMembers)
  const [selectedMember, setSelectedMember] = useState(null)
  const [showInviteModal, setShowInviteModal] = useState(false)
  const [activeTab, setActiveTab] = useState('members') // members, activity, settings

  const getRoleColor = (role) => {
    const colors = {
      Admin: '#3B82F6',
      Developer: '#22C55E',
      Viewer: '#A1A1AA'
    }
    return colors[role] || '#A1A1AA'
  }

  const getStatusBadge = (status) => {
    const badges = {
      active: 'badge-success',
      pending: 'badge-warning',
      inactive: 'badge-primary'
    }
    return badges[status] || 'badge-primary'
  }

  const getStatusIcon = (status) => {
    const icons = {
      active: CheckCircle,
      pending: Clock,
      inactive: XCircle
    }
    return icons[status] || Clock
  }

  const getActivityIcon = (type) => {
    const icons = {
      deployment: Activity,
      dataset: Users,
      training: Calendar
    }
    return icons[type] || Activity
  }

  const formatLastActive = (lastActive) => {
    if (!lastActive) return 'Never'
    const date = new Date(lastActive)
    const now = new Date()
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60))
    
    if (diffHours < 1) return 'Just now'
    if (diffHours < 24) return `${diffHours}h ago`
    return `${Math.floor(diffHours / 24)}d ago`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Team Management</h1>
          <p className="text-[#A1A1AA]">Manage team members, permissions, and collaboration</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            className="btn btn-ghost"
            onClick={() => setShowInviteModal(true)}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Invite Members
          </button>
          <button className="btn btn-primary">
            <Settings className="w-4 h-4 mr-2" />
            Team Settings
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Total Members</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">{team.length}</p>
            </div>
            <div className="w-10 h-10 bg-[#3B82F6] rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Active Members</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {team.filter(m => m.status === 'active').length}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#22C55E] rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Pending Invites</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {team.filter(m => m.status === 'pending').length}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#F59E0B] rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#A1A1AA] uppercase tracking-wide">Admins</p>
              <p className="text-2xl font-bold text-[#F4F4F5] mt-1">
                {team.filter(m => m.role === 'Admin').length}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#8B5CF6] rounded-lg flex items-center justify-center">
              <Crown className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="card">
        <div className="flex items-center space-x-1">
          {[
            { id: 'members', label: 'Team Members', icon: Users },
            { id: 'activity', label: 'Recent Activity', icon: Activity },
            { id: 'settings', label: 'Settings', icon: Settings }
          ].map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#3B82F6] text-white'
                    : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]'
                }`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className="w-4 h-4 mr-2" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'members' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-[#F4F4F5]">Team Members</h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-[#A1A1AA]">
                {team.filter(m => m.status === 'active').length} active of {team.length} total
              </span>
            </div>
          </div>
          
          <div className="space-y-4">
            {team.map(member => {
              const StatusIcon = getStatusIcon(member.status)
              const roleColor = getRoleColor(member.role)
              
              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg hover:bg-[#27272A] transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] rounded-full flex items-center justify-center text-white font-medium">
                      {member.avatar}
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-3 mb-1">
                        <h4 className="font-medium text-[#F4F4F5]">{member.name}</h4>
                        <span 
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{ 
                            backgroundColor: `${roleColor}20`, 
                            color: roleColor 
                          }}
                        >
                          {member.role}
                        </span>
                        <span className={`badge ${getStatusBadge(member.status)}`}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {member.status}
                        </span>
                      </div>
                      
                      <p className="text-sm text-[#A1A1AA] mb-2">{member.email}</p>
                      
                      <div className="flex items-center space-x-4 text-xs text-[#A1A1AA]">
                        <span>Joined {new Date(member.joinedAt).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Last active {formatLastActive(member.lastActive)}</span>
                        <span>•</span>
                        <span>{member.projects} projects</span>
                        <span>•</span>
                        <span>{member.models} models</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors">
                      <Mail className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {activeTab === 'activity' && (
        <div className="card">
          <h3 className="text-lg font-semibold text-[#F4F4F5] mb-6">Recent Team Activity</h3>
          
          <div className="space-y-4">
            {recentActivity.map(activity => {
              const ActivityIcon = getActivityIcon(activity.type)
              
              return (
                <div key={activity.id} className="flex items-start space-x-4 p-4 bg-[#0A0A0A] rounded-lg">
                  <div className="w-8 h-8 bg-[#27272A] rounded-lg flex items-center justify-center flex-shrink-0">
                    <ActivityIcon className="w-4 h-4 text-[#A1A1AA]" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-[#F4F4F5]">
                      <span className="font-medium">{activity.user}</span> {activity.action}{' '}
                      <span className="text-[#3B82F6] font-medium">{activity.target}</span>
                    </p>
                    <p className="text-sm text-[#A1A1AA] mt-1">
                      {new Date(activity.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* Role Permissions */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-6">Role Permissions</h3>
            
            <div className="space-y-4">
              {Object.entries(teamSettings.permissions).map(([role, permissions]) => {
                const roleColor = getRoleColor(role)
                
                return (
                  <div key={role} className="p-4 bg-[#0A0A0A] rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-[#F4F4F5] flex items-center">
                        <span 
                          className="w-3 h-3 rounded-full mr-3"
                          style={{ backgroundColor: roleColor }}
                        ></span>
                        {role}
                      </h4>
                      <span className="text-sm text-[#A1A1AA]">
                        {team.filter(m => m.role === role).length} member{team.filter(m => m.role === role).length !== 1 ? 's' : ''}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {permissions.map(permission => (
                        <div key={permission} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-[#22C55E]" />
                          <span className="text-sm text-[#F4F4F5] capitalize">
                            {permission.replace(/_/g, ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          
          {/* Integrations */}
          <div className="card">
            <h3 className="text-lg font-semibold text-[#F4F4F5] mb-6">Integrations</h3>
            
            <div className="space-y-4">
              {Object.entries(teamSettings.integrations).map(([integration, config]) => (
                <div key={integration} className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                  <div>
                    <h4 className="font-medium text-[#F4F4F5] capitalize">{integration}</h4>
                    <p className="text-sm text-[#A1A1AA]">
                      {config.connected 
                        ? config[integration === 'github' ? 'username' : integration === 'jira' ? 'project' : 'webhook']
                        : 'Not connected'
                      }
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <span className={`badge ${config.connected ? 'badge-success' : 'badge-primary'}`}>
                      {config.connected ? 'Connected' : 'Not connected'}
                    </span>
                    <button className="btn btn-ghost text-sm">
                      {config.connected ? 'Configure' : 'Connect'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#141414] rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#F4F4F5]">Invite Team Member</h2>
              <button 
                className="text-[#A1A1AA] hover:text-[#F4F4F5]"
                onClick={() => setShowInviteModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Email Address
                </label>
                <input 
                  type="email" 
                  className="input w-full"
                  placeholder="colleague@company.com"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Role
                </label>
                <select className="input w-full">
                  <option>Viewer</option>
                  <option>Developer</option>
                  <option>Admin</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                  Message (Optional)
                </label>
                <textarea 
                  className="input w-full h-20"
                  placeholder="Welcome to our ML team..."
                ></textarea>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button 
                  className="btn btn-ghost"
                  onClick={() => setShowInviteModal(false)}
                >
                  Cancel
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={() => {
                    setShowInviteModal(false)
                    // Handle invite
                  }}
                >
                  Send Invitation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Team