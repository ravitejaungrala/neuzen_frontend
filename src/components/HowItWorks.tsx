import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Brain, Target, Trophy, Zap, Cpu, Sparkles } from 'lucide-react';

const HowItWorks: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  // Auto-rotate steps
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const steps = [
    {
      icon: Upload,
      title: 'Upload Resume',
      description: 'Candidate uploads resume or connect LinkedIn profile',
      color: 'from-orange-400 to-orange-500'
    },
    {
      icon: Brain,
      title: 'AI Analyzes',
      description: 'AI extracts skills, experience, and qualifications',
      color: 'from-amber-500 to-orange-500'
    },
    {
      icon: Target,
      title: 'Match Score',
      description: 'Instant match percentage with job requirements',
      color: 'from-orange-500 to-amber-500'
    },
    {
      icon: Trophy,
      title: 'Auto Shortlist',
      description: 'AI automatically ranks and shortlists candidates',
      color: 'from-amber-400 to-orange-400'
    }
  ];

  return (
    <section id="how-it-works" className="py-24 px-4 sm:px-6 bg-gradient-to-b from-white via-orange-50/10 to-white">
      <div className="max-w-6xl mx-auto">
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
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-full border border-orange-200 mb-6"
          >
            <Sparkles className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-semibold text-orange-700">
              SIMPLE PROCESS
            </span>
          </motion.div>
          
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            How{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">
              AI Hiring Works
            </span>
          </h2>
          
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Four simple steps to find your perfect candidates
          </p>
        </motion.div>

        {/* Steps with AI Animation */}
        <div className="relative">
          {/* AI Processing Line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 2 }}
            className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-orange-200 to-transparent"
          />

          {/* AI Scanning Dot */}
          <motion.div
            animate={{ x: ['0%', '100%'] }}
            transition={{ duration: 8, repeat: Infinity }}
            className="hidden lg:block absolute top-1/2 left-0 w-4 h-4 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full -translate-y-1/2 -translate-x-1/2 shadow-lg"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = activeStep === index;

              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="relative"
                >
                  {/* Step Number with AI Pulse */}
                  <motion.div
                    animate={isActive ? { scale: [1, 1.2, 1] } : {}}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -top-4 -left-4 w-10 h-10 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-white font-bold shadow-lg z-10"
                  >
                    {index + 1}
                  </motion.div>

                  {/* Step Card */}
                  <div className={`bg-white rounded-2xl p-6 border-2 ${
                    isActive ? 'border-orange-300 shadow-xl' : 'border-gray-100 shadow-lg'
                  } hover:shadow-xl transition-all duration-500 h-full`}>
                    
                    {/* Animated Icon */}
                    <motion.div
                      animate={isActive ? { rotateY: 360 } : { rotateY: 0 }}
                      transition={{ duration: 0.6 }}
                      className="relative mb-6"
                    >
                      <div className={`w-16 h-16 bg-gradient-to-r ${step.color} rounded-2xl flex items-center justify-center mx-auto shadow-lg`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      
                      {/* Pulsing Ring for Active Step */}
                      {isActive && (
                        <motion.div
                          animate={{ scale: [1, 1.5, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute -inset-2 border-2 border-orange-300 rounded-2xl"
                        />
                      )}
                    </motion.div>

                    {/* Content */}
                    <div className="text-center space-y-3">
                      <h3 className="text-xl font-bold text-gray-900">
                        {step.title}
                      </h3>
                      
                      <p className="text-gray-600 leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    {/* AI Processing Indicator */}
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <div className="flex items-center justify-center space-x-2">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                          className="w-2 h-2 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
                        />
                        <span className="text-sm text-gray-600">
                          {isActive ? 'AI Processing...' : 'Ready'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Connector for Mobile */}
                  {index < steps.length - 1 && (
                    <div className="md:hidden absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-gray-200 to-gray-100">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        transition={{ delay: index * 0.2 }}
                        className="w-full h-full bg-gradient-to-r from-orange-400 to-amber-400 origin-left"
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bottom AI Stats */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-16 p-8 bg-gradient-to-r from-orange-50/50 to-amber-50/50 rounded-3xl border border-orange-100"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: 'Process Time', value: '2 mins', icon: Zap },
              { label: 'Accuracy', value: '99%', icon: Target },
              { label: 'AI Models', value: '24+', icon: Brain },
              { label: 'Success Rate', value: '98%', icon: Trophy }
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + idx * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className="text-2xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* AI Processing Animation */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-8 pt-6 border-t border-orange-100 text-center"
          >
            <div className="inline-flex items-center space-x-3 px-4 py-2 bg-white rounded-full border border-orange-200">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Cpu className="w-5 h-5 text-orange-500" />
              </motion.div>
              <span className="text-sm font-medium text-gray-700">
                AI actively learning and improving
              </span>
              <div className="flex space-x-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;