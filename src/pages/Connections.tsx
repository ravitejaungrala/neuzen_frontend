// src/pages/Connections.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link2, CheckCircle, X, Zap, RefreshCw } from 'lucide-react';
import Sidebar from '../components/layout/HRSidebar';
import HRSidebar from '../components/layout/HRSidebar';

interface Integration {
  id: string;
  name: string;
  description: string;
  connected: boolean;
  type: 'email' | 'storage' | 'social' | 'job-portal' | 'communication';
  lastSynced?: string;
  itemsSynced?: number;
}

const Connections: React.FC = () => {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: '1',
      name: 'LinkedIn',
      description: 'Import candidate profiles and connections',
      connected: true,
      type: 'social',
      lastSynced: '2 hours ago',
      itemsSynced: 245
    },
    {
      id: '2',
      name: 'Gmail',
      description: 'Sync emails and import contacts',
      connected: true,
      type: 'email',
      lastSynced: '1 hour ago',
      itemsSynced: 189
    },
    {
      id: '3',
      name: 'Outlook',
      description: 'Sync emails and calendar events',
      connected: false,
      type: 'email'
    },
    {
      id: '4',
      name: 'WhatsApp',
      description: 'Send messages and receive applications',
      connected: false,
      type: 'communication'
    },
    {
      id: '5',
      name: 'Naukri',
      description: 'Import job applications and candidate data',
      connected: false,
      type: 'job-portal'
    },
    {
      id: '6',
      name: 'Google Drive',
      description: 'Access stored resumes and documents',
      connected: true,
      type: 'storage',
      lastSynced: '30 minutes ago',
      itemsSynced: 567
    },
    {
      id: '7',
      name: 'OneDrive',
      description: 'Access Microsoft cloud storage files',
      connected: false,
      type: 'storage'
    },
    {
      id: '8',
      name: 'SharePoint',
      description: 'Connect to organizational documents',
      connected: false,
      type: 'storage'
    }
  ]);

  const toggleConnection = (id: string) => {
    setIntegrations(integrations.map(integration =>
      integration.id === id 
        ? { 
            ...integration, 
            connected: !integration.connected,
            ...(!integration.connected && {
              lastSynced: 'Just now',
              itemsSynced: Math.floor(Math.random() * 100) + 50
            })
          }
        : integration
    ));
  };

  const syncIntegration = (id: string) => {
    setIntegrations(integrations.map(integration =>
      integration.id === id && integration.connected
        ? {
            ...integration,
            lastSynced: 'Just now',
            itemsSynced: (integration.itemsSynced || 0) + Math.floor(Math.random() * 20) + 5
          }
        : integration
    ));
  };

  const connectAll = () => {
    setIntegrations(integrations.map(integration => ({
      ...integration,
      connected: true,
      lastSynced: integration.connected ? integration.lastSynced : 'Just now',
      itemsSynced: integration.connected ? integration.itemsSynced : Math.floor(Math.random() * 100) + 50
    })));
  };

  const getIcon = (name: string) => {
    const icons: { [key: string]: string } = {
      LinkedIn: '🔗', 
      Gmail: '📧', 
      Outlook: '📨', 
      WhatsApp: '💬',
      'Google Drive': '📁', 
      OneDrive: '☁️', 
      SharePoint: '🏢', 
      Naukri: '💼'
    };
    return icons[name] || '🔗';
  };

  const getTypeColor = (type: Integration['type']) => {
    const colors = {
      email: 'from-blue-500 to-cyan-500',
      storage: 'from-purple-500 to-pink-500',
      social: 'from-orange-500 to-red-500',
      'job-portal': 'from-green-500 to-teal-500',
      communication: 'from-yellow-500 to-amber-500'
    };
    return colors[type];
  };

  return (
    <div className="flex h-screen bg-background">
      <HRSidebar />
      
      <div className="flex-1 overflow-auto">
        <div className="p-8 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Connections</h1>
              <p className="text-gray-600 mt-1">Connect your tools to automatically import candidate data</p>
            </div>
            <div className="flex items-center space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-white border border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all flex items-center space-x-2"
              >
                <RefreshCw className="w-5 h-5" />
                <span>Sync All</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={connectAll}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
              >
                <Zap className="w-5 h-5" />
                <span>Connect All</span>
              </motion.button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {integrations.filter(i => i.connected).length}
              </div>
              <div className="text-gray-600">Connected</div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {integrations.reduce((acc, i) => acc + (i.itemsSynced || 0), 0)}
              </div>
              <div className="text-gray-600">Items Synced</div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {integrations.filter(i => i.connected && i.lastSynced).length}
              </div>
              <div className="text-gray-600">Active Sync</div>
            </div>
            <div className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100">
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {integrations.length}
              </div>
              <div className="text-gray-600">Total Available</div>
            </div>
          </div>

          {/* Integrations Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {integrations.map((integration, index) => (
              <motion.div
                key={integration.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02, y: -5 }}
                className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 hover:shadow-premium transition-all"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 bg-gradient-to-r ${getTypeColor(integration.type)} rounded-2xl flex items-center justify-center text-white text-xl`}>
                      {getIcon(integration.name)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{integration.name}</h3>
                      <p className="text-sm text-gray-600">{integration.type}</p>
                    </div>
                  </div>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    integration.connected ? 'bg-green-500' : 'bg-gray-400'
                  }`}>
                    {integration.connected ? (
                      <CheckCircle className="w-4 h-4 text-white" />
                    ) : (
                      <X className="w-4 h-4 text-white" />
                    )}
                  </div>
                </div>

                {/* Description */}
                <p className="text-gray-600 text-sm mb-4">{integration.description}</p>

                {/* Sync Info */}
                {integration.connected && integration.lastSynced && (
                  <div className="mb-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Last synced</span>
                      <span className="font-medium text-gray-900">{integration.lastSynced}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Items synced</span>
                      <span className="font-medium text-gray-900">{integration.itemsSynced}</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-2">
                  {integration.connected ? (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => syncIntegration(integration.id)}
                        className="flex-1 py-2 px-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center space-x-1 text-sm"
                      >
                        <RefreshCw className="w-4 h-4" />
                        <span>Sync</span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => toggleConnection(integration.id)}
                        className="flex-1 py-2 px-3 bg-red-100 text-red-700 font-medium rounded-xl hover:bg-red-200 transition-all text-sm"
                      >
                        Disconnect
                      </motion.button>
                    </>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleConnection(integration.id)}
                      className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center space-x-2"
                    >
                      <Link2 className="w-4 h-4" />
                      <span>Connect</span>
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Connections;