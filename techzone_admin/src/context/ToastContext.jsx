import { createContext, useContext, useEffect, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return undefined;
    const timer = window.setTimeout(() => setMessage(''), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);

  return (
    <ToastContext.Provider value={{ message, setMessage }}>
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast phải được dùng trong ToastProvider');
  return context.setMessage;
}

export function Toast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('Toast phải được dùng trong ToastProvider');
  const { message } = context;
  return message ? <div className="toast" data-testid="toast" role="status">{message}</div> : null;
}
