import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { useNotifications } from '../contexts/NotificationContext';

function Toast({ toast, onDismiss }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Entrée avec animation
    requestAnimationFrame(() => setVisible(true));
  }, []);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(() => onDismiss(toast.toastId), 300);
  };

  const config = {
    success: {
      icon: <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />,
      border: 'border-l-4 border-green-500',
      bg: 'bg-white dark:bg-gray-800',
    },
    warning: {
      icon: <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />,
      border: 'border-l-4 border-amber-500',
      bg: 'bg-white dark:bg-gray-800',
    },
    error: {
      icon: <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />,
      border: 'border-l-4 border-red-500',
      bg: 'bg-white dark:bg-gray-800',
    },
    info: {
      icon: <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />,
      border: 'border-l-4 border-blue-500',
      bg: 'bg-white dark:bg-gray-800',
    },
  };

  const style = config[toast.type] || config.info;

  return (
    <div
      className={`
        flex items-start gap-3 p-4 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700
        ${style.bg} ${style.border}
        transition-all duration-300 ease-out
        ${visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}
        max-w-sm w-full
      `}
    >
      {style.icon}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{toast.title}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{toast.message}</p>
      </div>
      <button
        onClick={handleDismiss}
        className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors flex-shrink-0"
      >
        <X className="w-4 h-4 text-gray-400" />
      </button>
    </div>
  );
}

export default function ToastNotification() {
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.toastId} className="pointer-events-auto">
          <Toast toast={toast} onDismiss={dismissToast} />
        </div>
      ))}
    </div>
  );
}
