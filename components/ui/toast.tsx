'use client';

import { useEffect, useState, useRef } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type ToastVariant = 'success' | 'error';

interface ToastProps {
  message: string;
  variant?: ToastVariant;
  duration?: number; // Duration in milliseconds, default 5000
  onClose?: () => void;
}

export function Toast({ message, variant = 'success', duration = 5000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Auto-dismiss after specified duration
    const timer = setTimeout(() => {
      setIsVisible(false);
      if (onClose) {
        setTimeout(onClose, 300); // Wait for fade-out animation
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  // Variant-specific styles
  const variantStyles = {
    success: {
      border: 'border-l-4 border-green-500',
      icon: <CheckCircle2 className="h-5 w-5 text-green-500" />,
      iconBg: 'bg-green-50',
    },
    error: {
      border: 'border-l-4 border-red-500',
      icon: <AlertCircle className="h-5 w-5 text-red-500" />,
      iconBg: 'bg-red-50',
    },
  };

  const style = variantStyles[variant];

  return (
    <div
      className={`fixed top-4 right-4 z-50 max-w-md w-full bg-white rounded-lg shadow-lg p-4 flex items-start gap-3 transition-all duration-300 ${
        isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
      } ${style.border}`}
      role="alert"
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
    >
      {/* Icon */}
      <div className={`flex-shrink-0 p-1 rounded-full ${style.iconBg}`}>
        {style.icon}
      </div>

      {/* Message */}
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{message}</p>
      </div>

      {/* Close Button */}
      {onClose && (
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="flex-shrink-0 inline-flex text-gray-400 hover:text-gray-500 focus:outline-none transition-colors duration-200 ease-in-out duration-200 ease-in-out duration-200 ease-in-out"
          aria-label="Close notification"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function useToast() {
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; variant: ToastVariant }>>([]);
  const instanceId = useRef(Math.random()).current;

  const showToast = (message: string, variant: ToastVariant = 'success') => {
    console.log('[DEBUG TOAST] showToast called (instance ' + instanceId + '):', { message, variant, currentToasts: toasts.length });
    const id = Date.now().toString();
    console.log('[DEBUG TOAST] Adding toast with ID:', id, 'to instance', instanceId);
    setToasts((prev) => {
      const newToasts = [...prev, { id, message, variant }];
      console.log('[DEBUG TOAST] New toasts array (instance ' + instanceId + '):', newToasts.length, 'items');
      return newToasts;
    });
  };

  const showSuccess = (message: string) => showToast(message, 'success');
  const showError = (message: string) => showToast(message, 'error');

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };

  return {
    toasts,
    showToast,
    showSuccess,
    showError,
    removeToast,
    ToastContainer: () => {
      console.log('[DEBUG TOAST] ToastContainer rendering (instance ' + instanceId + '), toasts:', toasts.length, 'items');
      return (
        <>
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              message={toast.message}
              variant={toast.variant}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </>
      );
    },
  };
}
