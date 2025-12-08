import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Play, Zap, Target, Users, Brain, Cpu, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const HeroSection: React.FC = () => {
  const [activeCandidate, setActiveCandidate] = useState(0);
  const [matchScore, setMatchScore] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCandidate((prev) => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Animate match score
  useEffect(() => {
    const candidates = [94, 87, 92];
    let currentScore = 0;
    const interval = setInterval(() => {
      currentScore += 1;
      if (currentScore > candidates[activeCandidate]) {
        clearInterval(interval);
        setMatchScore(candidates[activeCandidate]);
      } else {
        setMatchScore(currentScore);
      }
    }, 20);

    return () => clearInterval(interval);
  }, [activeCandidate]);

  const candidates = [
    { name: 'John Doe', role: 'Senior Frontend Dev', skills: ['React', 'TypeScript', 'Node.js'] },
    { name: 'Sarah Chen', role: 'UX Designer', skills: ['Figma', 'UI/UX', 'Prototyping'] },
    { name: 'Alex Kumar', role: 'Backend Engineer', skills: ['Python', 'AWS', 'Docker'] }
  ];

  const candidateScores = [94, 87, 92];

  return (
    <section className="relative min-h-screen flex items-center py-20 px-4 sm:px-6 bg-gradient-to-b from-white via-orange-50/20 to-white overflow-hidden">
      {/* AI Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Neural Network Lines */}
        <div className="absolute inset-0">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.1 }}
              transition={{ duration: 2, delay: i * 0.2, repeat: Infinity, repeatDelay: 3 }}
              className="absolute inset-0"
            >
              <svg className="w-full h-full">
                <path
                  d={`M${10 + i * 10},0 Q${50 + i * 10},50 ${90 + i * 10},100`}
                  stroke="url(#gradient)"
                  strokeWidth="0.5"
                  fill="none"
                  strokeDasharray="4"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fb923c" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.3" />
                  </linearGradient>
                </defs>
              </svg>
            </motion.div>
          ))}
        </div>

        {/* Floating AI Particles */}
        {[...Array(15)].map((_, i) => (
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
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: i * 0.3
            }}
          />
        ))}

        {/* Pulsing Orbs */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-orange-200/10 to-amber-200/10 rounded-full blur-3xl"
        />
      </div>

      <div className="relative max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div>
            {/* AI Badge with pulse */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500/10 to-amber-500/10 rounded-full border border-orange-200 mb-8 backdrop-blur-sm"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              >
                <Brain className="w-4 h-4 text-orange-600" />
              </motion.div>
              <span className="text-sm font-semibold text-orange-700">
                AI-POWERED HIRING
              </span>
              <div className="flex items-center space-x-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1 h-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"
                  />
                ))}
              </div>
            </motion.div>

            {/* Title with AI typing effect */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="mb-6"
            >
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
                AI That Finds Your{' '}
                <motion.span
                  className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500 inline-block"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  Perfect Candidates
                </motion.span>
              </h1>
            </motion.div>

            {/* AI Scanning Line */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, delay: 0.5 }}
              className="h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent mb-6 rounded-full"
            />

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-xl text-gray-600 mb-10"
            >
              Advanced AI extracts, matches, and screens candidates with{' '}
              <span className="text-orange-600 font-semibold">99% accuracy</span> — 
              complete hiring automation powered by neural networks.
            </motion.p>

            {/* Animated AI Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-3 gap-6 mb-10"
            >
              {[
                { label: 'Match Accuracy', value: '99%', icon: Target },
                { label: 'Time Saved', value: '85%', icon: Zap },
                { label: 'Happy Clients', value: '500+', icon: Users }
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7 + index * 0.1, type: "spring" }}
                  whileHover={{ scale: 1.05 }}
                  className="flex items-center space-x-3 group"
                >
                  <motion.div
                    animate={{ rotateY: 360 }}
                    transition={{ duration: 3, repeat: Infinity, delay: index * 0.5 }}
                    className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center shadow-lg"
                  >
                    <stat.icon className="w-6 h-6 text-white" />
                  </motion.div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-orange-500 group-hover:to-amber-500 transition-all duration-300">
                      {stat.value}
                    </div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA Buttons with AI pulse */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Link to="/signup">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center space-x-2 overflow-hidden group"
                >
                  {/* Pulsing effect */}
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl blur opacity-30"
                  />
                  
                  <span>Login as HR</span>
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </motion.div>
                </motion.button>
              </Link>
              
              <Link to="/signup?role=candidate">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-white text-gray-700 font-semibold rounded-2xl border-2 border-orange-200 hover:border-orange-300 hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 transition-all duration-300 flex items-center justify-center space-x-2 group"
                >
                  <span>Login as Candidate</span>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <Play className="w-5 h-5 text-orange-500 group-hover:text-amber-500 transition-colors" />
                  </motion.div>
                </motion.button>
              </Link>
            </motion.div>
          </div>

          {/* Right Dashboard with AI Animation */}
          <div className="relative">
            {/* AI Processing Ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 border-2 border-dashed border-orange-200 rounded-3xl"
            />

            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white rounded-3xl p-6 shadow-xl border border-orange-100 relative z-10"
            >
              {/* Header with AI indicator */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Cpu className="w-6 h-6 text-orange-500" />
                  </motion.div>
                  <h3 className="font-bold text-gray-900 text-lg">AI Candidate Match</h3>
                </div>
                <div className="flex items-center space-x-2">
                  <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-2 h-2 bg-green-500 rounded-full"
                  />
                  <span className="text-sm text-green-600">Processing</span>
                </div>
              </div>

              {/* Animated Candidate Card */}
              <motion.div
                key={activeCandidate}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="p-5 bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl border border-orange-200 mb-6"
              >
                {/* AI Scanning Line */}
                <motion.div
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="h-0.5 bg-gradient-to-r from-transparent via-orange-400 to-transparent rounded-full mb-4"
                />

                <div className="flex items-center space-x-4 mb-4">
                  {/* Animated Avatar */}
                  <motion.div
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="relative"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center shadow-lg">
                      <span className="text-white font-bold">
                        {candidates[activeCandidate].name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    {/* Pulsing ring */}
                    <motion.div
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="absolute -inset-1 border-2 border-orange-300 rounded-2xl"
                    />
                  </motion.div>
                  
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{candidates[activeCandidate].name}</h4>
                    <p className="text-sm text-gray-600">{candidates[activeCandidate].role}</p>
                  </div>
                  
                  {/* Animated Score */}
                  <div className="text-right">
                    <motion.div
                      key={matchScore}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-3xl font-bold text-orange-600"
                    >
                      {matchScore}%
                    </motion.div>
                    <div className="text-xs text-gray-500">AI Match Score</div>
                  </div>
                </div>

                {/* Skills with appear animation */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {candidates[activeCandidate].skills.map((skill, idx) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ scale: 1.1 }}
                      className="px-3 py-1 bg-white rounded-full text-sm text-gray-700 border border-orange-200 hover:border-orange-300 transition-colors"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>

                {/* AI Analysis Progress */}
                <div>
                  <div className="flex justify-between text-sm text-gray-600 mb-2">
                    <span>AI Analysis</span>
                    <span>{matchScore}% Complete</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${matchScore}%` }}
                      transition={{ duration: 1 }}
                      className="h-full bg-gradient-to-r from-orange-400 to-amber-400 rounded-full relative"
                    >
                      {/* Scanning effect */}
                      <motion.div
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                      />
                    </motion.div>
                  </div>
                </div>
              </motion.div>

              {/* AI Processing Indicators */}
              <div className="grid grid-cols-3 gap-4">
                {['Scanning', 'Analyzing', 'Matching'].map((process, idx) => (
                  <motion.div
                    key={process}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 + 0.3 }}
                    className="text-center"
                  >
                    <div className="text-sm text-gray-600 mb-2">{process}</div>
                    <div className="relative w-10 h-10 mx-auto">
                      {/* Rotating ring */}
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear", delay: idx * 0.2 }}
                        className="w-full h-full border-2 border-dashed border-orange-200 rounded-full"
                      />
                      {/* Pulsing center */}
                      <motion.div
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity, delay: idx * 0.2 }}
                        className="absolute inset-3 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;