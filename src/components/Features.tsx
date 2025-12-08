import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Target, Workflow, Zap, CheckCircle, Users, Shield, Clock, Cpu, Sparkles } from 'lucide-react';

const Features: React.FC = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: Brain,
      title: 'AI Resume Intelligence',
      description: 'Advanced neural networks extract skills and experience with 99% accuracy',
      capabilities: ['Deep learning parsing', 'Skill extraction', 'Experience validation', 'Sentiment analysis'],
      stats: { accuracy: '99.2%', speed: '1.8s', coverage: '1000+' },
      gradient: 'from-orange-500 to-amber-500'
    },
    {
      icon: Target,
      title: 'Smart Job Matching',
      description: 'Proprietary matching algorithm with contextual understanding',
      capabilities: ['Contextual matching', 'Skill gap analysis', 'Cultural fit scoring', 'Salary optimization'],
      stats: { accuracy: '96.5%', speed: '0.9s', coverage: '500+' },
      gradient: 'from-orange-600 to-amber-600'
    },
    {
      icon: Workflow,
      title: 'Automated Pipeline',
      description: 'End-to-end automation with intelligent scheduling',
      capabilities: ['Smart scheduling', 'Automated follow-ups', 'Multi-platform integration', 'Predictive analytics'],
      stats: { accuracy: '98.7%', speed: '3.2min', coverage: 'Unlimited' },
      gradient: 'from-amber-500 to-orange-500'
    }
  ];

  // Auto-rotate active feature
  React.useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % features.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 px-4 sm:px-6 bg-white relative overflow-hidden">
      {/* AI Background Animation */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Neural Network Connections */}
        <div className="absolute inset-0 opacity-5">
          <svg className="w-full h-full">
            {[...Array(6)].map((_, i) => (
              <motion.path
                key={i}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.1 }}
                transition={{ duration: 3, delay: i * 0.3, repeat: Infinity, repeatDelay: 2 }}
                d={`M${10 + i * 15},0 Q${50 + i * 10},50 ${90 + i * 15},100`}
                stroke="#fb923c"
                strokeWidth="0.5"
                fill="none"
                strokeDasharray="3"
              />
            ))}
          </svg>
        </div>

        {/* Floating AI Nodes */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-orange-400/20 to-amber-400/20 rounded-full"
            initial={{
              x: Math.random() * 100 + 'vw',
              y: Math.random() * 100 + 'vh'
            }}
            animate={{
              x: [null, Math.random() * 100 + 'vw'],
              y: [null, Math.random() * 100 + 'vh'],
              opacity: [0, 0.3, 0]
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.5
            }}
          />
        ))}
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* Header with AI animation */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          {/* Animated Badge */}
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
              <Cpu className="w-5 h-5 text-orange-600" />
            </motion.div>
            <span className="text-sm font-semibold text-orange-700">
              AI-POWERED FEATURES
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
          
          {/* Title with AI scanning effect */}
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Everything You Need{' '}
            <span className="relative inline-block">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
                To Hire Smarter
              </span>
              {/* Scanning line */}
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: "100%" }}
                transition={{ duration: 1.5 }}
                className="absolute -bottom-2 left-0 h-0.5 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full"
              />
            </span>
          </h2>
          
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-gray-600 max-w-3xl mx-auto"
          >
            Transform your hiring process with cutting-edge AI technology
          </motion.p>
        </motion.div>

        {/* Features Grid with AI animations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isActive = activeFeature === index;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                whileHover={{ y: -8 }}
                onHoverStart={() => setHoveredIndex(index)}
                onHoverEnd={() => setHoveredIndex(null)}
                className="group relative"
              >
                {/* AI Energy Orb */}
                <motion.div
                  animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                  transition={{ duration: 2, repeat: Infinity }}
                  className={`absolute -inset-1 bg-gradient-to-r ${feature.gradient} rounded-3xl blur opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                />

                {/* Card */}
                <div className={`relative bg-white rounded-3xl p-8 border-2 ${
                  isActive ? 'border-orange-300 shadow-xl' : 'border-gray-100 shadow-lg'
                } group-hover:border-orange-300 group-hover:shadow-xl transition-all duration-500 h-full overflow-hidden backdrop-blur-sm`}>
                  
                  {/* Animated Icon */}
                  <div className="relative mb-6">
                    <motion.div
                      animate={{ 
                        rotateY: hoveredIndex === index ? 180 : 0,
                        scale: hoveredIndex === index ? 1.1 : 1
                      }}
                      transition={{ duration: 0.6 }}
                      className="relative w-16 h-16 mx-auto"
                    >
                      {/* Orbital ring */}
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="absolute -inset-3 border-2 border-dashed border-orange-200 rounded-full"
                      />
                      
                      {/* Icon container */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center shadow-lg`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      
                      {/* Pulsing effect */}
                      {isActive && (
                        <motion.div
                          animate={{ scale: [1, 1.5, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute -inset-2 bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-2xl blur"
                        />
                      )}
                    </motion.div>
                  </div>

                  {/* Content */}
                  <div className="space-y-6">
                    {/* Title with AI typing effect */}
                    <h3 className="text-2xl font-bold text-center text-gray-900 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 transition-all duration-300">
                      {feature.title}
                    </h3>
                    
                    {/* Description */}
                    <p className="text-gray-600 text-center leading-relaxed">
                      {feature.description}
                    </p>

                    {/* AI Processing Stats */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="grid grid-cols-3 gap-4 p-4 bg-gradient-to-r from-orange-50/50 to-amber-50/50 rounded-2xl border border-orange-100"
                    >
                      {Object.entries(feature.stats).map(([key, value], idx) => (
                        <motion.div
                          key={key}
                          initial={{ scale: 0 }}
                          whileInView={{ scale: 1 }}
                          transition={{ delay: 0.4 + idx * 0.1, type: "spring" }}
                          className="text-center"
                        >
                          <div className="text-xl font-bold text-gray-900">
                            {value}
                          </div>
                          <div className="text-xs text-gray-600 uppercase tracking-wider">
                            {key}
                          </div>
                        </motion.div>
                      ))}
                    </motion.div>

                    {/* AI Capabilities */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-center space-x-2">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                        >
                          <Zap className="w-5 h-5 text-orange-500" />
                        </motion.div>
                        <span className="font-semibold text-orange-600">AI Capabilities</span>
                      </div>
                      <ul className="space-y-2">
                        {feature.capabilities.map((capability, capIndex) => (
                          <motion.li
                            key={capability}
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + capIndex * 0.1 }}
                            className="flex items-center space-x-3 text-gray-700 group/list-item"
                          >
                            {/* Pulsing dot */}
                            <motion.div
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 1.5, repeat: Infinity, delay: capIndex * 0.2 }}
                              className="w-2 h-2 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full flex-shrink-0"
                            />
                            <span className="group-hover/list-item:text-orange-600 transition-colors duration-200">
                              {capability}
                            </span>
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    {/* AI Processing Indicator */}
                    <div className="pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                        <span>AI Processing</span>
                        <motion.div
                          animate={{ opacity: [1, 0.5, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="flex items-center space-x-1"
                        >
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-green-600 font-medium">Active</span>
                        </motion.div>
                      </div>
                      <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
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
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom AI Stats */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-20 p-8 bg-gradient-to-r from-orange-50/80 to-amber-50/80 rounded-3xl border border-orange-100 backdrop-blur-sm"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Companies Using AI', value: '500+', icon: Users },
              { label: 'Candidates Matched', value: '10K+', icon: CheckCircle },
              { label: 'Time Saved', value: '85%', icon: Clock },
              { label: 'Accuracy Rate', value: '99%', icon: Shield }
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + idx * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="text-center group"
              >
                {/* Rotating icon */}
                <motion.div
                  animate={{ rotateY: 360 }}
                  transition={{ duration: 6, repeat: Infinity, delay: idx * 0.5 }}
                  className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                >
                  <stat.icon className="w-8 h-8 text-white" />
                </motion.div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Features;