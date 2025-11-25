import React, { useState } from 'react'
import { 
  User, 
  Key, 
  Bell, 
  Shield, 
  CreditCard, 
  Palette, 
  Database,
  Cpu,
  Globe,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Download,
  Upload,
  Settings as SettingsIcon,
  CheckCircle,
  AlertTriangle,
  Zap
} from 'lucide-react'

function Settings() {
  const [activeTab, setActiveTab] = useState('profile')
  const [showApiKey, setShowApiKey] = useState(false)
  const [saveStatus, setSaveStatus] = useState('idle') // idle, saving, saved, error
  const [settings, setSettings] = useState({
    // Profile
    name: 'AI Developer',
    email: 'dev@company.com',
    company: 'TechCorp Inc.',
    role: 'ML Engineer',
    bio: 'Passionate about building AI solutions for real-world problems.',
    
    // API
    apiKey: 'sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    
    // Notifications
    emailNotifications: true,
    deploymentAlerts: true,
    trainingUpdates: true,
    billingAlerts: true,
    weeklyReports: false,
    
    // Security
    twoFactorAuth: true,
    sessionTimeout: 24,
    allowedIPs: ['192.168.1.100', '10.0.0.5'],
    
    // Appearance
    theme: 'dark',
    compactMode: false,
    animations: true,
    
    // Compute
    defaultGPU: 'RTX 3080',
    autoScale: true,
    maxInstances: 10,
    region: 'US-East-1',
    
    // Billing
    billingEmail: 'billing@company.com',
    paymentMethod: 'card-1234',
    
    // Integrations
    github: { connected: true, username: 'company-dev' },
    slack: { connected: false, webhook: '' },
    jira: { connected: true, project: 'ML-123' }
  })

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'api', label: 'API Keys', icon: Key },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'compute', label: 'Compute', icon: Cpu },
    { id: 'integrations', label: 'Integrations', icon: Globe }
  ]

  const handleSave = async () => {
    setSaveStatus('saving')
    // Simulate API call
    setTimeout(() => {
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 3000)
    }, 1000)
  }

  const handleSettingChange = (path, value) => {
    setSettings(prev => {
      const keys = path.split('.')
      const newSettings = { ...prev }
      let current = newSettings
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {}
        current = current[keys[i]]
      }
      
      current[keys[keys.length - 1]] = value
      return newSettings
    })
  }

  const getSaveButtonContent = () => {
    switch (saveStatus) {
      case 'saving':
        return (
          <>
            <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
            Saving...
          </>
        )
      case 'saved':
        return (
          <>
            <CheckCircle className="w-4 h-4 mr-2" />
            Saved!
          </>
        )
      case 'error':
        return (
          <>
            <AlertTriangle className="w-4 h-4 mr-2" />
            Error
          </>
        )
      default:
        return (
          <>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </>
        )
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#F4F4F5] mb-2">Settings</h1>
          <p className="text-[#A1A1AA]">Manage your account, preferences, and integrations</p>
        </div>
        
        <button 
          className={`btn ${
            saveStatus === 'saving' ? 'btn-secondary' :
            saveStatus === 'saved' ? 'btn-primary' :
            saveStatus === 'error' ? 'btn-primary' :
            'btn-primary'
          }`}
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
        >
          {getSaveButtonContent()}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card sticky top-6">
            <nav className="space-y-1">
              {tabs.map(tab => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeTab === tab.id
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#27272A]'
                    }`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    <Icon className="w-4 h-4 mr-3" />
                    {tab.label}
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          <div className="card">
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Profile Information</h3>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      className="input w-full"
                      value={settings.name}
                      onChange={(e) => handleSettingChange('name', e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      className="input w-full"
                      value={settings.email}
                      onChange={(e) => handleSettingChange('email', e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Company
                    </label>
                    <input
                      type="text"
                      className="input w-full"
                      value={settings.company}
                      onChange={(e) => handleSettingChange('company', e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Role
                    </label>
                    <select
                      className="input w-full"
                      value={settings.role}
                      onChange={(e) => handleSettingChange('role', e.target.value)}
                    >
                      <option>ML Engineer</option>
                      <option>Data Scientist</option>
                      <option>AI Researcher</option>
                      <option>Software Engineer</option>
                      <option>Product Manager</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Bio
                  </label>
                  <textarea
                    className="input w-full h-24"
                    value={settings.bio}
                    onChange={(e) => handleSettingChange('bio', e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                    Profile Picture
                  </label>
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] rounded-full flex items-center justify-center text-white font-medium text-xl">
                      AD
                    </div>
                    <div className="flex space-x-2">
                      <button className="btn btn-ghost text-sm">
                        <Upload className="w-3 h-3 mr-1" />
                        Upload
                      </button>
                      <button className="btn btn-ghost text-sm">
                        <Download className="w-3 h-3 mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'api' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">API Keys</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      API Key
                    </label>
                    <div className="flex space-x-2">
                      <div className="relative flex-1">
                        <input
                          type={showApiKey ? 'text' : 'password'}
                          className="input w-full pr-10"
                          value={settings.apiKey}
                          onChange={(e) => handleSettingChange('apiKey', e.target.value)}
                          readOnly
                        />
                        <button
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#A1A1AA] hover:text-[#F4F4F5]"
                          onClick={() => setShowApiKey(!showApiKey)}
                        >
                          {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <button className="btn btn-ghost">
                        Regenerate
                      </button>
                      <button className="btn btn-ghost">
                        Copy
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-[#0A0A0A] p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-[#F4F4F5] mb-2">Usage</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#A1A1AA]">Requests this month</span>
                        <span className="text-[#F4F4F5]">1,234 / 10,000</span>
                      </div>
                      <div className="w-full bg-[#27272A] rounded-full h-2">
                        <div className="h-2 bg-[#3B82F6] rounded-full" style={{ width: '12%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Notification Preferences</h3>
                
                <div className="space-y-4">
                  {[
                    { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive notifications via email' },
                    { key: 'deploymentAlerts', label: 'Deployment Alerts', description: 'Get notified when deployments succeed or fail' },
                    { key: 'trainingUpdates', label: 'Training Updates', description: 'Updates on training progress and completion' },
                    { key: 'billingAlerts', label: 'Billing Alerts', description: 'Important billing and usage alerts' },
                    { key: 'weeklyReports', label: 'Weekly Reports', description: 'Weekly summary of your ML activities' }
                  ].map(setting => (
                    <div key={setting.key} className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                      <div>
                        <h4 className="text-sm font-medium text-[#F4F4F5]">{setting.label}</h4>
                        <p className="text-xs text-[#A1A1AA]">{setting.description}</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings[setting.key]}
                          onChange={(e) => handleSettingChange(setting.key, e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-[#27272A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3B82F6]"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Security Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="text-md font-medium text-[#F4F4F5] mb-4">Authentication</h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                        <div>
                          <h5 className="text-sm font-medium text-[#F4F4F5]">Two-Factor Authentication</h5>
                          <p className="text-xs text-[#A1A1AA]">Add an extra layer of security to your account</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={settings.twoFactorAuth}
                            onChange={(e) => handleSettingChange('twoFactorAuth', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-[#27272A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3B82F6]"></div>
                        </label>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                          Session Timeout (hours)
                        </label>
                        <select
                          className="input w-32"
                          value={settings.sessionTimeout}
                          onChange={(e) => handleSettingChange('sessionTimeout', parseInt(e.target.value))}
                        >
                          <option value={1}>1 hour</option>
                          <option value={4}>4 hours</option>
                          <option value={8}>8 hours</option>
                          <option value={24}>24 hours</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-medium text-[#F4F4F5] mb-4">Access Control</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                          Allowed IP Addresses
                        </label>
                        <textarea
                          className="input w-full h-24"
                          placeholder="Enter IP addresses, one per line"
                          value={settings.allowedIPs.join('\n')}
                          onChange={(e) => handleSettingChange('allowedIPs', e.target.value.split('\n').filter(ip => ip.trim()))}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'billing' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Billing & Subscription</h3>
                
                <div className="space-y-6">
                  <div className="p-4 bg-[#0A0A0A] rounded-lg">
                    <h4 className="text-md font-medium text-[#F4F4F5] mb-2">Current Plan: Pro</h4>
                    <p className="text-sm text-[#A1A1AA] mb-4">$49/month • Next billing date: Feb 15, 2024</p>
                    <div className="flex space-x-2">
                      <button className="btn btn-ghost text-sm">View Usage</button>
                      <button className="btn btn-ghost text-sm">Change Plan</button>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-md font-medium text-[#F4F4F5] mb-4">Billing Information</h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                          Billing Email
                        </label>
                        <input
                          type="email"
                          className="input w-full"
                          value={settings.billingEmail}
                          onChange={(e) => handleSettingChange('billingEmail', e.target.value)}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                          Payment Method
                        </label>
                        <div className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-lg">
                          <div className="flex items-center space-x-3">
                            <CreditCard className="w-5 h-5 text-[#A1A1AA]" />
                            <span className="text-[#F4F4F5]">**** **** **** 1234</span>
                          </div>
                          <button className="btn btn-ghost text-sm">Update</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Appearance Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Theme
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {['dark', 'light', 'auto'].map(theme => (
                        <button
                          key={theme}
                          className={`p-3 rounded-lg border-2 text-sm capitalize transition-colors ${
                            settings.theme === theme
                              ? 'border-[#3B82F6] bg-[#3B82F6]/10 text-[#3B82F6]'
                              : 'border-[#27272A] text-[#A1A1AA] hover:border-[#A1A1AA]'
                          }`}
                          onClick={() => handleSettingChange('theme', theme)}
                        >
                          {theme}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {[
                      { key: 'compactMode', label: 'Compact Mode', description: 'Use smaller spacing and smaller components' },
                      { key: 'animations', label: 'Animations', description: 'Enable smooth transitions and animations' }
                    ].map(setting => (
                      <div key={setting.key} className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                        <div>
                          <h4 className="text-sm font-medium text-[#F4F4F5]">{setting.label}</h4>
                          <p className="text-xs text-[#A1A1AA]">{setting.description}</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            className="sr-only peer"
                            checked={settings[setting.key]}
                            onChange={(e) => handleSettingChange(setting.key, e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-[#27272A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3B82F6]"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'compute' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Compute Settings</h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Default GPU Type
                    </label>
                    <select
                      className="input w-full"
                      value={settings.defaultGPU}
                      onChange={(e) => handleSettingChange('defaultGPU', e.target.value)}
                    >
                      <option>RTX 3080</option>
                      <option>RTX 4090</option>
                      <option>A100</option>
                      <option>V100</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                      Default Region
                    </label>
                    <select
                      className="input w-full"
                      value={settings.region}
                      onChange={(e) => handleSettingChange('region', e.target.value)}
                    >
                      <option>US-East-1</option>
                      <option>US-West-2</option>
                      <option>EU-West-1</option>
                      <option>Asia-Pacific-1</option>
                    </select>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                      <div>
                        <h4 className="text-sm font-medium text-[#F4F4F5]">Auto Scaling</h4>
                        <p className="text-xs text-[#A1A1AA]">Automatically scale compute resources based on demand</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings.autoScale}
                          onChange={(e) => handleSettingChange('autoScale', e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-[#27272A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3B82F6]"></div>
                      </label>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[#F4F4F5] mb-2">
                        Max Instances
                      </label>
                      <input
                        type="number"
                        className="input w-32"
                        value={settings.maxInstances}
                        onChange={(e) => handleSettingChange('maxInstances', parseInt(e.target.value))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-[#F4F4F5]">Integrations</h3>
                
                <div className="space-y-4">
                  {[
                    { key: 'github', label: 'GitHub', icon: '🐙', description: 'Connect your GitHub repositories' },
                    { key: 'slack', label: 'Slack', icon: '💬', description: 'Send notifications to Slack channels' },
                    { key: 'jira', label: 'Jira', icon: '📊', description: 'Track ML projects in Jira' }
                  ].map(integration => (
                    <div key={integration.key} className="flex items-center justify-between p-4 bg-[#0A0A0A] rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-[#27272A] rounded-lg flex items-center justify-center text-lg">
                          {integration.icon}
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-[#F4F4F5]">{integration.label}</h4>
                          <p className="text-xs text-[#A1A1AA]">{integration.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        <span className={`badge ${settings[integration.key].connected ? 'badge-success' : 'badge-primary'}`}>
                          {settings[integration.key].connected ? 'Connected' : 'Not connected'}
                        </span>
                        <button className="btn btn-ghost text-sm">
                          {settings[integration.key].connected ? 'Configure' : 'Connect'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings