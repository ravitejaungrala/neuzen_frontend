// src/pages/Pricing.tsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Star, Zap, Crown } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Pricing: React.FC = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');

  const plans = [
    {
      name: 'Starter',
      description: 'Perfect for small teams and startups',
      price: { monthly: 29, quarterly: 25, yearly: 19 },
      features: [
        'Up to 10 job postings',
        'Basic AI matching',
        '100 candidate profiles',
        'Email support',
        'Basic analytics'
      ],
      cta: 'Get Started',
      popular: false,
      icon: Zap
    },
    {
      name: 'Professional',
      description: 'Ideal for growing businesses',
      price: { monthly: 79, quarterly: 69, yearly: 59 },
      features: [
        'Unlimited job postings',
        'Advanced AI matching',
        '1000 candidate profiles',
        'Priority support',
        'Advanced analytics',
        'Custom integrations',
        'API access'
      ],
      cta: 'Start Free Trial',
      popular: true,
      icon: Crown
    },
    {
      name: 'Enterprise',
      description: 'For large organizations',
      price: { monthly: 199, quarterly: 179, yearly: 149 },
      features: [
        'Everything in Professional',
        'Unlimited candidates',
        'Dedicated account manager',
        'Custom AI training',
        'SLA guarantee',
        'On-premise deployment',
        'White-label solution'
      ],
      cta: 'Contact Sales',
      popular: false,
      icon: Star
    }
  ];

  const getPrice = (plan: typeof plans[0]) => {
    return plan.price[billingCycle];
  };

  const getSavings = (plan: typeof plans[0]) => {
    const monthlyPrice = plan.price.monthly;
    const currentPrice = plan.price[billingCycle];
    const savings = ((monthlyPrice - currentPrice) / monthlyPrice) * 100;
    return savings > 0 ? Math.round(savings) : 0;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choose the plan that works best for your hiring needs. All plans include our core AI matching technology.
            </p>
          </motion.div>

          {/* Billing Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center mb-12"
          >
            <div className="bg-surface rounded-2xl p-2 shadow-soft border border-gray-100 flex">
              {(['monthly', 'quarterly', 'yearly'] as const).map((cycle) => (
                <button
                  key={cycle}
                  onClick={() => setBillingCycle(cycle)}
                  className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center space-x-2 ${
                    billingCycle === cycle
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>{cycle.charAt(0).toUpperCase() + cycle.slice(1)}</span>
                  {getSavings(plans[1]) > 0 && cycle !== 'monthly' && (
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                      Save {getSavings(plans[1])}%
                    </span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                whileHover={{ scale: plan.popular ? 1.02 : 1.01, y: -5 }}
                className={`relative bg-surface rounded-3xl p-8 shadow-soft border transition-all ${
                  plan.popular
                    ? 'border-orange-500 shadow-premium scale-105'
                    : 'border-gray-100 hover:shadow-premium'
                }`}
              >
                {/* Popular Badge */}
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold shadow-lg">
                      Most Popular
                    </div>
                  </div>
                )}

                {/* Header */}
                <div className="text-center mb-6">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                    plan.popular
                      ? 'bg-gradient-to-r from-orange-500 to-red-500'
                      : 'bg-gray-100'
                  }`}>
                    <plan.icon className={`w-8 h-8 ${
                      plan.popular ? 'text-white' : 'text-gray-600'
                    }`} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600">{plan.description}</p>
                </div>

                {/* Price */}
                <div className="text-center mb-6">
                  <div className="flex items-baseline justify-center space-x-2">
                    <span className="text-4xl font-bold text-gray-900">${getPrice(plan)}</span>
                    <span className="text-gray-600">/month</span>
                  </div>
                  {billingCycle !== 'monthly' && (
                    <div className="text-sm text-green-600 font-medium mt-1">
                      Save {getSavings(plan)}% vs monthly
                    </div>
                  )}
                </div>

                {/* Features */}
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <motion.li
                      key={feature}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 + featureIndex * 0.05 + 0.5 }}
                      className="flex items-center space-x-3 text-gray-700"
                    >
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span>{feature}</span>
                    </motion.li>
                  ))}
                </ul>

                {/* CTA Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`w-full py-4 px-6 rounded-2xl font-semibold transition-all ${
                    plan.popular
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg hover:shadow-xl'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {plan.cta}
                </motion.button>
              </motion.div>
            ))}
          </div>

          {/* FAQ Section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mt-20 text-center"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Frequently Asked Questions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {[
                {
                  question: 'Can I change plans later?',
                  answer: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.'
                },
                {
                  question: 'Is there a free trial?',
                  answer: 'Yes, all paid plans include a 14-day free trial. No credit card required.'
                },
                {
                  question: 'How does AI matching work?',
                  answer: 'Our AI analyzes candidate skills, experience, and job requirements to provide accurate match scores.'
                },
                {
                  question: 'What support is included?',
                  answer: 'All plans include email support. Professional and Enterprise include priority support.'
                }
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="bg-surface rounded-2xl p-6 shadow-soft border border-gray-100 text-left"
                >
                  <h4 className="font-semibold text-gray-900 mb-2">{faq.question}</h4>
                  <p className="text-gray-600">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Pricing;