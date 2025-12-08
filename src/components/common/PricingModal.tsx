import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sparkles, Zap, Crown, Shield, CreditCard, AlertCircle } from 'lucide-react';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  userType: 'hr' | 'candidate';
}

interface PlanFeatures {
  name: string;
  price: {
    monthly: number;
    quarterly: number;
    annual: number;
  };
  description: string;
  features: string[];
  limitations?: string[];
  popular?: boolean;
}

interface PricingPlans {
  basic: PlanFeatures;
  pro: PlanFeatures;
  enterprise: PlanFeatures;
}

const PricingModal: React.FC<PricingModalProps> = ({ isOpen, onClose, userType }) => {
  const [selectedPlan, setSelectedPlan] = useState<string>('pro');
  const [selectedBillingCycle, setSelectedBillingCycle] = useState<'monthly' | 'quarterly' | 'annual'>('annual');
  const [showPaymentStatus, setShowPaymentStatus] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'success' | 'failed'>('pending');

  const pricingPlans: Record<'hr' | 'candidate', PricingPlans> = {
    candidate: {
      basic: {
        name: 'Basic',
        price: { monthly: 0, quarterly: 0, annual: 0 },
        description: 'Essential job search tools',
        features: [
          'Basic AI Resume Analysis',
          'Up to 50 job applications/month',
          'Standard Job Matching',
          'Email Support'
        ],
        limitations: ['Limited AI insights', 'No priority support']
      },
      pro: {
        name: 'Pro',
        price: { monthly: 29, quarterly: 75, annual: 249 },
        description: 'Advanced career growth',
        features: [
          'Advanced AI Resume Analysis',
          'Unlimited applications',
          'Smart Job Matching AI',
          'Priority Support',
          'Interview Preparation AI'
        ],
        popular: true
      },
      enterprise: {
        name: 'Premium',
        price: { monthly: 99, quarterly: 267, annual: 899 },
        description: 'Complete career transformation',
        features: [
          'All Pro features',
          'Dedicated Career Coach',
          '1-on-1 Interview Coaching',
          'Salary Negotiation AI',
          'Career Path Simulation'
        ]
      }
    },
    hr: {
      basic: {
        name: 'Starter',
        price: { monthly: 0, quarterly: 0, annual: 0 },
        description: 'Essential hiring tools',
        features: [
          'Up to 3 job postings',
          'Basic Candidate Management',
          'Standard Analytics',
          'Email Support'
        ],
        limitations: ['Limited AI features', 'Basic reporting']
      },
      pro: {
        name: 'Professional',
        price: { monthly: 199, quarterly: 537, annual: 1799 },
        description: 'Advanced recruitment',
        features: [
          'Unlimited job postings',
          'AI-Powered Screening',
          'Advanced Analytics',
          'Priority Support',
          'Team Collaboration Tools'
        ],
        popular: true
      },
      enterprise: {
        name: 'Enterprise',
        price: { monthly: 499, quarterly: 1347, annual: 4499 },
        description: 'Complete hiring suite',
        features: [
          'All Professional features',
          'Dedicated Account Manager',
          'Custom AI Training',
          '24/7 Support',
          'White-label Solutions'
        ]
      }
    }
  };

  const plans = pricingPlans[userType];
  const billingCycles = [
    { id: 'monthly' as const, label: 'Monthly', discount: 0 },
    { id: 'quarterly' as const, label: 'Quarterly', discount: 15 },
    { id: 'annual' as const, label: 'Yearly', discount: 30 }
  ];

  const calculatePrice = (planKey: keyof typeof plans) => {
    const plan = plans[planKey];
    const price = plan.price[selectedBillingCycle];
    const discount = billingCycles.find(bc => bc.id === selectedBillingCycle)?.discount || 0;
    const discountedPrice = price * (1 - discount / 100);
    return {
      original: price,
      discounted: discountedPrice,
      discount
    };
  };

  const simulatePayment = (planKey: keyof typeof plans) => {
    setShowPaymentStatus(true);
    setPaymentStatus('pending');
    
    setTimeout(() => {
      const isSuccess = Math.random() > 0.1;
      setPaymentStatus(isSuccess ? 'success' : 'failed');
      
      if (isSuccess) {
        setTimeout(() => {
          onClose();
          setShowPaymentStatus(false);
        }, 2000);
      }
    }, 2000);
  };

  const handleUpgrade = (planKey: keyof typeof plans) => {
    if (planKey === 'basic') return;
    
    const priceInfo = calculatePrice(planKey);
    const plan = plans[planKey];
    
    simulatePayment(planKey);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            {/* Modal - Smaller Size */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6 text-white">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Sparkles className="w-5 h-5" />
                    <h2 className="text-xl font-bold">Upgrade Plan</h2>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-1 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-purple-100 text-sm mt-1">
                  Unlock premium AI features
                </p>
              </div>

              {showPaymentStatus ? (
                // Payment Status View
                <div className="p-6">
                  <div className={`rounded-xl border-2 p-6 text-center ${
                    paymentStatus === 'pending' 
                      ? 'border-yellow-200 bg-yellow-50' 
                      : paymentStatus === 'success' 
                      ? 'border-green-200 bg-green-50' 
                      : 'border-red-200 bg-red-50'
                  }`}>
                    {paymentStatus === 'pending' && (
                      <>
                        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <CreditCard className="w-8 h-8 text-yellow-600 animate-pulse" />
                        </div>
                        <h3 className="text-lg font-bold text-yellow-700 mb-2">Processing Payment</h3>
                        <p className="text-yellow-600 text-sm mb-4">Please wait...</p>
                        <div className="w-full bg-yellow-200 rounded-full h-1.5 mb-4">
                          <motion.div
                            className="bg-yellow-500 h-1.5 rounded-full"
                            initial={{ width: '0%' }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          />
                        </div>
                      </>
                    )}
                    
                    {paymentStatus === 'success' && (
                      <>
                        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Check className="w-8 h-8 text-green-600" />
                        </div>
                        <h3 className="text-lg font-bold text-green-700 mb-2">Payment Successful!</h3>
                        <p className="text-green-600 text-sm mb-4">Subscription activated</p>
                        <div className="bg-white rounded-lg p-3 mb-4 text-sm">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-gray-600">Plan:</span>
                            <span className="font-semibold">{plans[selectedPlan as keyof typeof plans]?.name}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-gray-600">Amount:</span>
                            <span className="font-bold text-green-600">
                              ${calculatePrice(selectedPlan as keyof typeof plans).discounted.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </>
                    )}
                    
                    {paymentStatus === 'failed' && (
                      <>
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                          <X className="w-8 h-8 text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold text-red-700 mb-2">Payment Failed</h3>
                        <p className="text-red-600 text-sm mb-4">Please try again</p>
                        <button
                          onClick={() => setShowPaymentStatus(false)}
                          className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg font-medium hover:bg-red-700 transition-colors"
                        >
                          Try Again
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ) : (
                // Pricing Plans View
                <div className="p-6 max-h-[70vh] overflow-y-auto">
                  {/* Billing Toggle */}
                  <div className="mb-6">
                    <div className="flex justify-center">
                      <div className="inline-flex bg-gray-100 p-1 rounded-xl">
                        {billingCycles.map((cycle) => (
                          <button
                            key={cycle.id}
                            onClick={() => setSelectedBillingCycle(cycle.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                              selectedBillingCycle === cycle.id
                                ? 'bg-white shadow text-purple-600'
                                : 'text-gray-600 hover:text-gray-900'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span>{cycle.label}</span>
                              {cycle.discount > 0 && (
                                <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                                  -{cycle.discount}%
                                </span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing Cards - Compact */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    {(Object.entries(plans) as [keyof typeof plans, PlanFeatures][]).map(([key, plan]) => {
                      const price = calculatePrice(key);
                      return (
                        <motion.div
                          key={key}
                          whileHover={{ y: -5 }}
                          className={`relative rounded-xl border p-4 flex flex-col ${
                            plan.popular
                              ? 'border-purple-500 shadow-lg'
                              : 'border-gray-200'
                          }`}
                        >
                          {plan.popular && (
                            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                              <div className="px-3 py-0.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                                <Crown className="w-3 h-3" />
                                POPULAR
                              </div>
                            </div>
                          )}

                          <div className="mb-4">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                              {key === 'pro' && <Zap className="w-4 h-4 text-yellow-500" />}
                            </div>
                            <p className="text-gray-600 text-sm mb-3">{plan.description}</p>
                            
                            <div className="mb-3">
                              {price.discount > 0 && price.original > 0 ? (
                                <div className="flex items-end gap-1.5">
                                  <span className="text-2xl font-bold text-gray-900">
                                    ${price.discounted.toFixed(0)}
                                  </span>
                                  <span className="text-sm text-gray-400 line-through">
                                    ${price.original}
                                  </span>
                                </div>
                              ) : (
                                <div className="text-2xl font-bold text-gray-900">
                                  {price.original === 0 ? 'Free' : `$${price.original}`}
                                </div>
                              )}
                              <div className="text-xs text-gray-500 mt-0.5">
                                per {selectedBillingCycle === 'monthly' ? 'month' : 
                                     selectedBillingCycle === 'quarterly' ? '3 months' : 'year'}
                              </div>
                            </div>
                          </div>

                          <div className="flex-1 mb-4">
                            <div className="space-y-2">
                              {plan.features.slice(0, 4).map((feature, idx) => (
                                <div key={idx} className="flex items-start gap-2">
                                  <Check className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                                  <span className="text-sm text-gray-700">{feature}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedPlan(key);
                              handleUpgrade(key);
                            }}
                            disabled={key === 'basic'}
                            className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all ${
                              plan.popular
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow'
                                : key === 'basic'
                                ? 'bg-gray-100 text-gray-400 cursor-default'
                                : 'bg-gray-800 text-white hover:bg-gray-900'
                            }`}
                          >
                            {key === 'basic' ? 'Current Plan' : 'Upgrade Now'}
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* Payment Notice - Compact */}
                  <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 rounded-xl p-4 mb-6">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-sm font-bold text-gray-900 mb-1">
                          ⚠️ Payment Simulation
                        </h4>
                        <p className="text-xs text-gray-600">
                          This is a demo. Real payment gateway coming soon.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Feature Comparison - Compact */}
                  <div className="border rounded-xl overflow-hidden">
                    <div className="bg-gray-50 p-3 border-b">
                      <h4 className="text-sm font-bold text-gray-900">Quick Comparison</h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="p-2 text-left font-medium text-gray-700">Feature</th>
                            <th className="p-2 text-center font-medium text-gray-700">Basic</th>
                            <th className="p-2 text-center font-medium text-gray-700">Pro</th>
                            <th className="p-2 text-center font-medium text-gray-700">Premium</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          <tr>
                            <td className="p-2 text-gray-700">AI Analysis</td>
                            <td className="p-2 text-center">
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                Basic
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                                Advanced
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                                Premium
                              </span>
                            </td>
                          </tr>
                          <tr className="bg-gray-50">
                            <td className="p-2 text-gray-700">Support</td>
                            <td className="p-2 text-center text-gray-500 text-xs">Email</td>
                            <td className="p-2 text-center text-green-600 text-xs font-medium">Priority</td>
                            <td className="p-2 text-center text-purple-600 text-xs font-medium">24/7</td>
                          </tr>
                          <tr>
                            <td className="p-2 text-gray-700">Storage</td>
                            <td className="p-2 text-center text-gray-500 text-xs">5 GB</td>
                            <td className="p-2 text-center text-green-600 text-xs font-medium">50 GB</td>
                            <td className="p-2 text-center text-purple-600 text-xs font-medium">Unlimited</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer */}
              {!showPaymentStatus && (
                <div className="border-t p-4 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="text-gray-600 text-xs flex items-center gap-1.5">
                      <Shield className="w-3 h-3" />
                      <span>Secure & encrypted</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg font-medium hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          const currentPlan = plans[selectedPlan as keyof typeof plans];
                          if (currentPlan && selectedPlan !== 'basic') {
                            handleUpgrade(selectedPlan as keyof typeof plans);
                          }
                        }}
                        disabled={selectedPlan === 'basic'}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                          selectedPlan === 'basic'
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Upgrade</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default PricingModal;