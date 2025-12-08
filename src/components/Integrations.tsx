import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link2, CheckCircle, Zap, Cpu, Sparkles, Globe, Shield, RefreshCw } from 'lucide-react';

const Integrations: React.FC = () => {
  const [activeIntegration, setActiveIntegration] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);

  const integrations = [
    {
      name: 'LinkedIn',
      type: 'Social Network',
      description: 'Import profiles, connections, and professional data',
      connected: true,
      color: 'from-blue-600 to-blue-700',
      icon: '🔗',
      syncSpeed: 'Real-time',
      status: 'Active'
    },
    {
      name: 'Gmail',
      type: 'Email Platform',
      description: 'Sync emails, contacts, and communication history',
      connected: true,
      color: 'from-red-500 to-orange-500',
      icon: '📧',
      syncSpeed: 'Instant',
      status: 'Active'
    },
    {
      name: 'Google Drive',
      type: 'Cloud Storage',
      description: 'Access stored resumes, documents, and files',
      connected: true,
      color: 'from-green-500 to-teal-500',
      icon: '📁',
      syncSpeed: 'Continuous',
      status: 'Active'
    },
    {
      name: 'WhatsApp',
      type: 'Communication',
      description: 'Send messages, updates, and interview invites',
      connected: false,
      color: 'from-green-600 to-emerald-500',
      icon: '💬',
      syncSpeed: 'Manual',
      status: 'Connect'
    },
    {
      name: 'Outlook',
      type: 'Email Platform',
      description: 'Sync Office 365 emails and calendars',
      connected: false,
      color: 'from-blue-500 to-cyan-500',
      icon: '📨',
      syncSpeed: 'API',
      status: 'Connect'
    },
    {
      name: 'OneDrive',
      type: 'Cloud Storage',
      description: 'Access Microsoft cloud documents and files',
      connected: false,
      color: 'from-blue-700 to-indigo-600',
      icon: '☁️',
      syncSpeed: 'API',
      status: 'Connect'
    },
    {
      name: 'Naukri',
      type: 'Job Portal',
      description: 'Import job applications and candidate profiles',
      connected: false,
      color: 'from-orange-600 to-red-500',
      icon: '💼',
      syncSpeed: 'Scheduled',
      status: 'Connect'
    },
    {
      name: 'Slack',
      type: 'Team Communication',
      description: 'Send notifications and updates to teams',
      connected: false,
      color: 'from-purple-500 to-pink-500',
      icon: '💬',
      syncSpeed: 'Webhook',
      status: 'Connect'
    }
  ];

  // Auto-rotate active integration
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIntegration((prev) => (prev + 1) % integrations.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Simulate sync progress
  const handleSync = () => {
    if (syncing) return;
    
    setSyncing(true);
    setSyncProgress(0);
    
    const interval = setInterval(() => {
      setSyncProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setSyncing(false);
            setSyncProgress(0);
          }, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 100);
  };

  return (
    <section id="integrations" className="relative py-24 px-4 sm:px-6 bg-gradient-to-b from-white via-orange-50/10 to-white overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0">
        {/* Connection Lines */}
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 12 + i * 3, repeat: Infinity, delay: i * 2 }}
              className="absolute top-1/3 left-0 h-0.5 w-full bg-gradient-to-r from-transparent via-orange-300 to-transparent"
            />
          ))}
        </div>

        {/* Floating Connection Nodes */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-gradient-to-r from-orange-400/30 to-amber-400/30 rounded-full"
            initial={{
              x: Math.random() * 100 + 'vw',
              y: Math.random() * 100 + 'vh',
              opacity: 0
            }}
            animate={{
              x: [null, Math.random() * 100 + 'vw'],
              y: [null, Math.random() * 100 + 'vh'],
              opacity: [0, 0.4, 0]
            }}
            transition={{
              duration: 4 + Math.random() * 3,
              repeat: Infinity,
              delay: i * 0.3
            }}
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          {/* Badge */}
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-full border border-orange-200 mb-6 backdrop-blur-sm"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            >
              <Link2 className="w-5 h-5 text-orange-500" />
            </motion.div>
            <span className="text-sm font-semibold text-orange-700">
              SEAMLESS INTEGRATIONS
            </span>
            <div className="flex items-center space-x-1">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                  className="w-1.5 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
                />
              ))}
            </div>
          </motion.div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Connect With{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
              Your Favorite Tools
            </span>
          </h2>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            AI automatically extracts candidate data from all sources and syncs seamlessly with your workflow
          </p>
        </motion.div>

        {/* Sync Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-12 p-6 bg-gradient-to-r from-orange-50/80 to-amber-50/80 rounded-3xl border border-orange-100 backdrop-blur-sm"
        >
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <motion.div
                animate={{ rotate: syncing ? 360 : 0 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center"
              >
                {syncing ? (
                  <RefreshCw className="w-6 h-6 text-white" />
                ) : (
                  <Cpu className="w-6 h-6 text-white" />
                )}
              </motion.div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {syncing ? 'AI Syncing Data...' : 'AI Integration Hub'}
                </h3>
                <p className="text-gray-600">
                  {syncing ? `Processing integrations... ${syncProgress}%` : 'Ready to connect and sync'}
                </p>
              </div>
            </div>

            {/* Sync Progress */}
            {syncing ? (
              <div className="flex-1 max-w-md">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Syncing Data</span>
                  <span>{syncProgress}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-orange-400 to-amber-400 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${syncProgress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSync}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center space-x-2"
              >
                <Zap className="w-5 h-5" />
                <span>Sync All Integrations</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {integrations.map((integration, index) => {
            const isActive = activeIntegration === index;

            return (
              <motion.div
                key={integration.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="group relative"
              >
                {/* Active Glow */}
                {isActive && (
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className={`absolute -inset-1 bg-gradient-to-r ${integration.color} rounded-3xl blur opacity-20`}
                  />
                )}

                <div className={`relative bg-white rounded-2xl p-6 border-2 ${
                  integration.connected ? 'border-orange-200' : 'border-gray-100'
                } group-hover:border-orange-300 shadow-lg group-hover:shadow-xl transition-all duration-500 h-full`}>
                  
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className={`text-2xl ${
                        integration.connected ? 'opacity-100' : 'opacity-70'
                      }`}>
                        {integration.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{integration.name}</h3>
                        <p className="text-sm text-gray-500">{integration.type}</p>
                      </div>
                    </div>
                    
                    {/* Status Indicator */}
                    {integration.connected ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center space-x-1"
                      >
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-xs text-green-600 font-medium">Live</span>
                      </motion.div>
                    ) : (
                      <div className="w-2 h-2 bg-gray-300 rounded-full" />
                    )}
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                    {integration.description}
                  </p>

                  {/* Connection Details */}
                  <div className="mb-6 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Sync Speed</span>
                      <span className="font-medium text-gray-900">{integration.syncSpeed}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Data Security</span>
                      <Shield className="w-4 h-4 text-green-500" />
                    </div>
                  </div>

                  {/* Connect Button */}
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-full py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center space-x-2 ${
                      integration.connected
                        ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border border-green-200'
                        : 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg hover:shadow-xl'
                    }`}
                  >
                    {integration.connected ? (
                      <>
                        <CheckCircle className="w-5 h-5" />
                        <span>Connected</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-5 h-5" />
                        <span>Connect Now</span>
                      </>
                    )}
                  </motion.button>

                  {/* AI Processing Indicator */}
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">AI Processing</span>
                      <div className="flex items-center space-x-1">
                        {integration.connected ? (
                          <>
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1.5, repeat: Infinity }}
                              className="w-1.5 h-1.5 bg-green-500 rounded-full"
                            />
                            <span className="text-green-600">Active</span>
                          </>
                        ) : (
                          <span className="text-gray-400">Standby</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Security & Compliance */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12 p-8 bg-gradient-to-r from-orange-50/50 to-amber-50/50 rounded-3xl border border-orange-100 backdrop-blur-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: 'Enterprise Security',
                description: 'Bank-level encryption and SOC2 compliance',
                color: 'from-green-500 to-emerald-500'
              },
              {
                icon: Globe,
                title: 'Global Compliance',
                description: 'GDPR, CCPA, and data privacy compliant',
                color: 'from-blue-500 to-cyan-500'
              },
              {
                icon: Zap,
                title: 'Real-time Sync',
                description: 'Instant data synchronization across platforms',
                color: 'from-orange-500 to-amber-500'
              }
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + idx * 0.1 }}
                className="text-center"
              >
                <motion.div
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 6, repeat: Infinity, delay: idx * 0.5 }}
                  className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg`}
                >
                  <item.icon className="w-8 h-8 text-white" />
                </motion.div>
                <h4 className="text-lg font-bold text-gray-900 mb-2">
                  {item.title}
                </h4>
                <p className="text-gray-600 text-sm">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Integrations;