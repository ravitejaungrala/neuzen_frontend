import React from 'react';
import { motion } from 'framer-motion';
import { Clock, CreditCard, CheckCircle, XCircle } from 'lucide-react';

interface PaymentStatusProps {
  status: 'pending' | 'success' | 'failed';
  plan: string;
  amount: number;
}

const PaymentStatus: React.FC<PaymentStatusProps> = ({ status, plan, amount }) => {
  const statusConfig = {
    pending: {
      icon: Clock,
      title: 'Payment Pending',
      message: 'Your payment is being processed',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    success: {
      icon: CheckCircle,
      title: 'Payment Successful!',
      message: 'Your subscription has been activated',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    failed: {
      icon: XCircle,
      title: 'Payment Failed',
      message: 'Please try again or contact support',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    }
  };

  const config = statusConfig[status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-2xl border-2 ${config.borderColor} ${config.bgColor} p-6 max-w-md mx-auto`}
    >
      <div className="flex flex-col items-center text-center">
        <div className="mb-4">
          <config.icon className={`w-16 h-16 ${config.color}`} />
        </div>
        <h3 className={`text-2xl font-bold ${config.color} mb-2`}>
          {config.title}
        </h3>
        <p className="text-gray-600 mb-4">{config.message}</p>
        
        <div className="bg-white rounded-xl p-4 w-full mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600">Plan:</span>
            <span className="font-semibold">{plan}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Amount:</span>
            <span className="font-bold text-lg">${amount.toFixed(2)}</span>
          </div>
        </div>

        {status === 'pending' && (
          <div className="w-full mb-4">
            <div className="text-sm text-gray-500 mb-2">Payment will be processed shortly...</div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-blue-500 h-2 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: '60%' }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </div>
        )}

        <div className="text-sm text-gray-500 mt-4">
          You will receive a confirmation email with invoice details
        </div>
      </div>
    </motion.div>
  );
};

export default PaymentStatus;