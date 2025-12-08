import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, User, CheckCircle, Star, TrendingUp, Zap, Target, Brain, Briefcase, FileText, Award } from 'lucide-react';

const ToggleSection: React.FC = () => {
  const [isHRView, setIsHRView] = useState(true);
  const [activeCard, setActiveCard] = useState(0);

  // Rotate active card
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCard(prev => (prev + 1) % 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const hrFeatures = [
    {
      icon: Brain,
      label: 'AI Job Matching',
      value: '99% Accuracy',
      description: 'Advanced neural networks match candidates to job requirements',
      gradient: 'from-orange-500 to-amber-500',
      color: 'orange'
    },
    {
      icon: Target,
      label: 'Smart Shortlist',
      value: 'Auto-ranked',
      description: 'AI automatically ranks candidates based on fit score',
      gradient: 'from-orange-600 to-red-500',
      color: 'red'
    },
    {
      icon: Zap,
      label: 'Skill Analysis',
      value: 'Deep Insights',
      description: 'Comprehensive skill analysis with gap identification',
      gradient: 'from-amber-500 to-orange-600',
      color: 'amber'
    }
  ];

  const candidateFeatures = [
    {
      icon: FileText,
      label: 'Resume Scan',
      value: 'Instant Analysis',
      description: 'AI instantly analyzes and scores your resume',
      gradient: 'from-blue-500 to-cyan-500',
      color: 'blue'
    },
    {
      icon: TrendingUp,
      label: 'Skill Score',
      value: 'Detailed Breakdown',
      description: 'Get detailed breakdown of your skills and gaps',
      gradient: 'from-blue-600 to-indigo-500',
      color: 'indigo'
    },
    {
      icon: Briefcase,
      label: 'Job Matches',
      value: 'Personalized',
      description: 'Personalized job matches based on your profile',
      gradient: 'from-cyan-500 to-blue-500',
      color: 'cyan'
    }
  ];

  return (
    <section className="relative py-24 px-4 sm:px-6 bg-gradient-to-b from-white via-orange-50/10 to-white overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0">
        {/* Animated Lines */}
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 8 + i * 2, repeat: Infinity, delay: i * 1 }}
            className="absolute top-1/3 left-0 h-0.5 w-full bg-gradient-to-r from-transparent via-orange-300/20 to-transparent"
          />
        ))}
      </div>

      <div className="relative max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-full border border-orange-200 mb-6 backdrop-blur-sm"
          >
            <span className="text-sm font-semibold text-orange-700">
              DUAL PLATFORM EXPERIENCE
            </span>
            <div className="flex items-center space-x-1">
              {[0, 1].map((i) => (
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
            One Platform,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
              Two Powerful Views
            </span>
          </h2>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experience the power of AI hiring from both HR and candidate perspectives
          </p>
        </motion.div>

        {/* Enhanced Toggle Switch */}
        <motion.div 
          className="relative flex items-center justify-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Background Glow */}
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -inset-4 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-3xl blur"
          />

          <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-2 shadow-xl border border-orange-100 flex">
            <button
              onClick={() => setIsHRView(true)}
              className={`relative px-10 py-4 rounded-xl font-semibold transition-all duration-500 flex items-center space-x-3 z-10 ${
                isHRView 
                  ? 'text-white' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Users className="w-6 h-6" />
              <span className="text-lg">HR Dashboard</span>
              {isHRView && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
            
            <button
              onClick={() => setIsHRView(false)}
              className={`relative px-10 py-4 rounded-xl font-semibold transition-all duration-500 flex items-center space-x-3 z-10 ${
                !isHRView 
                  ? 'text-white' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <User className="w-6 h-6" />
              <span className="text-lg">Candidate View</span>
              {!isHRView && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl -z-10"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          </div>
        </motion.div>

        {/* Animated Preview Cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={isHRView ? 'hr' : 'candidate'}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            {/* AI Processing Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 border-2 border-dashed border-orange-200/50 rounded-3xl"
            />

            <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-orange-100">
              {/* Header */}
              <div className="text-center mb-12">
                <h3 className="text-3xl font-bold text-gray-900 mb-4">
                  {isHRView ? 'HR Dashboard Preview' : 'Candidate Experience Preview'}
                </h3>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  {isHRView 
                    ? 'Powerful AI tools to streamline your hiring process and find the best talent'
                    : 'AI-powered tools to enhance your job search and career growth'
                  }
                </p>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {(isHRView ? hrFeatures : candidateFeatures).map((feature, index) => {
                  const Icon = feature.icon;
                  const isActive = index === activeCard;

                  return (
                    <motion.div
                      key={feature.label}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5, scale: 1.02 }}
                      className="group relative"
                    >
                      {/* Glow effect for active card */}
                      {isActive && (
                        <motion.div
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className={`absolute -inset-1 bg-gradient-to-r ${feature.gradient} rounded-3xl blur opacity-20`}
                        />
                      )}

                      <div className={`relative bg-gradient-to-br from-white to-gray-50 rounded-2xl p-6 border-2 ${
                        isActive ? 'border-orange-300' : 'border-gray-100'
                      } shadow-lg group-hover:shadow-xl transition-all duration-500 h-full`}>
                        
                        {/* Icon with animation */}
                        <div className="relative mb-6">
                          <motion.div
                            animate={{ 
                              rotateY: isActive ? 180 : 0,
                              scale: isActive ? 1.1 : 1
                            }}
                            transition={{ duration: 0.6 }}
                            className="relative w-16 h-16 mx-auto"
                          >
                            {/* Orbital ring */}
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                              className="absolute -inset-2 border-2 border-dashed border-gray-200 rounded-full"
                            />
                            
                            {/* Icon container */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                              <Icon className="w-8 h-8 text-white" />
                            </div>
                          </motion.div>
                        </div>

                        {/* Content */}
                        <div className="text-center space-y-4">
                          <h4 className="text-xl font-bold text-gray-900 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 transition-all duration-300">
                            {feature.label}
                          </h4>
                          
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-900 bg-clip-text text-transparent"
                          >
                            {feature.value}
                          </motion.div>
                          
                          <p className="text-gray-600 text-sm leading-relaxed">
                            {feature.description}
                          </p>
                        </div>

                        {/* AI Processing Indicator */}
                        <div className="mt-6 pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">AI Processing</span>
                            <div className="flex items-center space-x-2">
                              <motion.div
                                animate={{ scale: [1, 1.2, 1] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="w-2 h-2 bg-green-500 rounded-full"
                              />
                              <span className="text-green-600 font-medium">Active</span>
                            </div>
                          </div>
                          <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden mt-2">
                            <motion.div
                              animate={{ 
                                width: ['0%', '100%', '0%'],
                                x: ['-100%', '100%']
                              }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className={`h-full bg-gradient-to-r ${feature.gradient} rounded-full`}
                            />
                          </div>
                        </div>

                        {/* Hover effect */}
                        <motion.div
                          initial={{ opacity: 0 }}
                          whileHover={{ opacity: 1 }}
                          className="absolute inset-0 bg-gradient-to-br from-orange-50/20 to-amber-50/20 rounded-2xl"
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Bottom Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-12 pt-8 border-t border-gray-100"
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[
                    { 
                      label: isHRView ? 'Avg. Time Saved' : 'Resume Analysis', 
                      value: isHRView ? '85%' : '2 seconds',
                      icon: isHRView ? Zap : FileText 
                    },
                    { 
                      label: isHRView ? 'Match Accuracy' : 'Job Matches', 
                      value: isHRView ? '99%' : '10+ daily',
                      icon: isHRView ? Target : Briefcase 
                    },
                    { 
                      label: isHRView ? 'Candidates Processed' : 'Skill Score', 
                      value: isHRView ? '10K+' : '98/100',
                      icon: isHRView ? Users : TrendingUp 
                    },
                    { 
                      label: isHRView ? 'HR Satisfaction' : 'Success Rate', 
                      value: isHRView ? '98%' : '95%',
                      icon: isHRView ? CheckCircle : Award 
                    },
                  ].map((stat, idx) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6 + idx * 0.1 }}
                      className="text-center p-4 bg-gradient-to-br from-orange-50/50 to-amber-50/50 rounded-2xl border border-orange-100"
                    >
                      <stat.icon className="w-6 h-6 text-orange-500 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-gray-900 mb-1">
                        {stat.value}
                      </div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};

export default ToggleSection;