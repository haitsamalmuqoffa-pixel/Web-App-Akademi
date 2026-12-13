import React, { createContext, useCallback, useContext, useState } from 'react';
import { Icon } from '../components/Icons.jsx';

const ToastContext = createContext({ showToast: () => {} });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3400);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="atm-toast-stack" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className={`atm-toast is-${t.type}`}>
            <Icon
              name={t.type === 'success' ? 'check-circle' : t.type === 'error' ? 'x' : 'sparkles'}
              size={16}
            />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
