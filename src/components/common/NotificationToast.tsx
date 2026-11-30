import React from 'react';
import { usePortfolio } from '../../context/PortfolioContext';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const NotificationToast: React.FC = () => {
  const { notification } = usePortfolio();

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          id="global-notification-toast"
          className="fixed bottom-6 right-6 z-50 max-w-md flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700/80 text-slate-900 dark:text-white text-sm"
        >
          {notification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
          {notification.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />}
          {notification.type === 'info' && <Info className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />}
          <span className="font-medium">{notification.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
