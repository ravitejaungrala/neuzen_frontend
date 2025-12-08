import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const AILoadingScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [showLines, setShowLines] = useState([false, false]);

  useEffect(() => {
    // Fast progress animation - complete in 1.8 seconds
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return Math.min(prev + 5.5, 100);
      });
    }, 30);

    // Show text lines sequentially
    const lineTimers = [
      setTimeout(() => setShowLines(prev => [true, prev[1]]), 300),
      setTimeout(() => setShowLines(prev => [prev[0], true]), 1000),
    ];

    return () => {
      clearInterval(progressInterval);
      lineTimers.forEach(timer => clearTimeout(timer));
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden p-4">
      {/* Glass/Mirror Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50/30 via-amber-50/40 to-orange-100/30 backdrop-blur-xl">
        {/* Glass effect layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-white/15 to-transparent" />
        
        {/* Reflective grid pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(90deg, transparent 95%, ${'#FB923C'} 100%),
                             linear-gradient(0deg, transparent 95%, ${'#F97316'} 100%)`,
            backgroundSize: '50px 50px',
          }} />
        </div>
        
        {/* Floating gradient orbs */}
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full blur-3xl"
            style={{
              width: `${200 + i * 100}px`,
              height: `${200 + i * 100}px`,
              background: i === 0 
                ? 'radial-gradient(circle, rgba(251,146,60,0.3) 0%, transparent 70%)'
                : i === 1
                ? 'radial-gradient(circle, rgba(253,230,138,0.2) 0%, transparent 70%)'
                : 'radial-gradient(circle, rgba(255,237,213,0.1) 0%, transparent 70%)',
            }}
            animate={{
              x: [0, Math.cos(i) * 100, 0],
              y: [0, Math.sin(i) * 100, 0],
            }}
            transition={{
              duration: 10 + i * 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>

      {/* Main Content Container - Glass Card */}
      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <div className="bg-white/30 backdrop-blur-2xl border border-white/40 rounded-3xl shadow-2xl overflow-hidden">
          {/* Inner gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-orange-100/20 via-amber-100/10 to-orange-50/10" />
          
          {/* Shiny reflection effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
          
          {/* Content */}
          <div className="relative z-10 p-8 sm:p-12 md:p-16">
            
            {/* Company Name - Single Line with Zoom */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ 
                scale: [1, 1.02, 1],
                opacity: 1
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity,
                ease: "easeInOut" 
              }}
              className="mb-10 md:mb-12 text-center"
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight">
                <span className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 bg-clip-text text-transparent">
                  HireGen
                </span>
                <span className="text-orange-600 ml-2 sm:ml-3 md:ml-4">AI</span>
              </h1>
            </motion.div>

            {/* Main Message - Center Aligned */}
            <div className="space-y-4 md:space-y-6 mb-10 md:mb-12 text-center">
              {/* Line 1 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: showLines[0] ? 1 : 0, y: showLines[0] ? 0 : 20 }}
                transition={{ duration: 0.5 }}
              >
                <div className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800">
                  The Best HR Recruiter Platform
                </div>
              </motion.div>

              {/* Line 2 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: showLines[1] ? 1 : 0, y: showLines[1] ? 0 : 20 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-700">
                  Makes Hiring <span className="text-orange-600 font-black">FASTER</span> Using AI
                </div>
              </motion.div>
            </div>

            {/* Progress Bar - Glass Style */}
            <div className="max-w-lg mx-auto mb-10 md:mb-12">
              <div className="flex justify-between text-gray-600 text-sm mb-3">
                <span>Loading Platform</span>
                <span className="font-bold text-orange-600">{progress}%</span>
                <span>Ready</span>
              </div>
              
              <div className="w-full h-3 bg-white/50 backdrop-blur-sm rounded-full overflow-hidden border border-white/60">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                  className="h-full bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 relative"
                >
                  {/* Glass reflection effect */}
                  <motion.div
                    animate={{ x: ['-100%', '100%'] }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
                  />
                </motion.div>
              </div>
            </div>

            {/* Stats - Glass Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: progress > 50 ? 1 : 0, y: progress > 50 ? 0 : 20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-3 gap-4 max-w-md mx-auto"
            >
              {[
                { value: '5x', label: 'Faster', emoji: '⚡' },
                { value: '98%', label: 'Accurate', emoji: '🎯' },
                { value: '500+', label: 'Clients', emoji: '🏢' },
              ].map((stat, index) => (
                <div 
                  key={index} 
                  className="bg-white/40 backdrop-blur-sm border border-white/50 rounded-2xl p-4 text-center shadow-lg"
                >
                  <div className="text-2xl sm:text-3xl font-black text-orange-600 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600 font-medium">
                    {stat.emoji} {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Loading Indicator */}
            <motion.div
              animate={{ 
                rotate: 360
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity,
                ease: "linear" 
              }}
              className="mt-10 md:mt-12 flex justify-center"
            >
              <div className="w-8 h-8 border-4 border-white/60 border-t-orange-500 rounded-full backdrop-blur-sm" />
            </motion.div>

            {/* Tagline */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: progress >= 100 ? 1 : 0 }}
              transition={{ duration: 0.3 }}
              className="mt-6 text-center"
            >
              <div className="text-sm text-gray-500 font-medium">
                Transforming HR recruitment with AI intelligence
              </div>
            </motion.div>
          </div>
          
          {/* Edge glow effect */}
          <div className="absolute inset-0 border-2 border-white/20 rounded-3xl pointer-events-none" />
        </div>
      </div>

      {/* Floating Icons - Glass Style */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 3, repeat: Infinity }}
        className="absolute top-8 left-8 text-2xl sm:text-3xl text-orange-500/60 backdrop-blur-sm"
      >
        🚀
      </motion.div>
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
        className="absolute bottom-8 right-8 text-2xl sm:text-3xl text-orange-500/60 backdrop-blur-sm"
      >
        💡
      </motion.div>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute top-8 right-8 text-xl sm:text-2xl text-amber-500/50"
      >
        ✨
      </motion.div>
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-8 left-8 text-xl sm:text-2xl text-amber-500/50"
      >
        🔄
      </motion.div>
    </div>
  );
};

export default AILoadingScreen;