import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

// Type for Lucide icons (React SVG component)
type LucideIcon = React.FC<React.SVGProps<SVGSVGElement>>;

interface StatCard {
  icon: LucideIcon;
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
  color: string; // tailwind bg-gradient-to-r colors
}

interface StatsCardsProps {
  stats: StatCard[];
}

const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ scale: 1.02, y: -5 }}
          className="bg-surface rounded-3xl p-6 shadow-soft border border-gray-100 hover:shadow-premium transition-all"
        >
          {/* Icon + Trend */}
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 bg-gradient-to-r ${stat.color} rounded-2xl flex items-center justify-center`}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>

            <div
              className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium ${
                stat.trend === 'up'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-red-50 text-red-700'
              }`}
            >
              {stat.trend === 'up' ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>{stat.change}</span>
            </div>
          </div>

          {/* Value */}
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</h3>

          {/* Label */}
          <p className="text-gray-600">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default StatsCards;
