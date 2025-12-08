// src/components/dashboard/IntegrationsMini.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, CheckCircle, X, Zap } from 'lucide-react';

const IntegrationsMini: React.FC = () => {
  const [integrations, setIntegrations] = useState([
    { id: 1, name: 'Gmail', connected: true, type: 'email' },
    { id: 2, name: 'Outlook', connected: false, type: 'email' },
    { id: 3, name: 'LinkedIn', connected: true, type: 'social' },
    { id: 4, name: 'Naukri', connected: false, type: 'job-portal' },
    { id: 5, name: 'Google Drive', connected: true, type: 'storage' },
    { id: 6, name: 'OneDrive', connected: false, type: 'storage' },
  ]);

  const toggleConnection = (id: number) => {
    setIntegrations(integrations.map(integration =>
      integration.id === id 
        ? { ...integration, connected: !integration.connected }
        : integration
    ));
  };

  const getIcon = (name: string) => {
    const icons: { [key: string]: string } = {
      LinkedIn: '🔗', Gmail: '📧', Outlook: '📨', 
      'Google Drive': '📁', OneDrive: '☁️', Naukri: '💼'
    };
    return icons[name] || '🔗';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-surface rounded-3xl p-8 shadow-soft border border-gray-100"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Integrations</h3>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2 text-sm"
        >
          <Zap className="w-4 h-4" />
          <span>Connect All</span>
        </motion.button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <AnimatePresence>
          {integrations.map((integration) => (
            <motion.div
              key={integration.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className={`relative p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                integration.connected
                  ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200'
                  : 'bg-gray-50 border-gray-200 hover:border-orange-300'
              }`}
              onClick={() => toggleConnection(integration.id)}
            >
              {/* Status Indicator */}
              <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center ${
                integration.connected ? 'bg-green-500' : 'bg-gray-400'
              }`}>
                {integration.connected ? (
                  <CheckCircle className="w-4 h-4 text-white" />
                ) : (
                  <X className="w-4 h-4 text-white" />
                )}
              </div>

              <div className="text-center">
                <div className="text-2xl mb-2">{getIcon(integration.name)}</div>
                <div className="text-sm font-medium text-gray-900">{integration.name}</div>
                <div className={`text-xs mt-1 ${
                  integration.connected ? 'text-green-600' : 'text-gray-500'
                }`}>
                  {integration.connected ? 'Connected' : 'Click to connect'}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default IntegrationsMini;