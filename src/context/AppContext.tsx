import { createContext, useContext, useState, useCallback } from 'react';

interface Toast { id: string; message: string; type: 'success'|'error'|'info'; exiting?: boolean }
interface ToastCtx { toasts: Toast[]; addToast: (m: string, t?: 'success'|'error'|'info') => void; removeToast: (id: string) => void }

const Ctx = createContext<ToastCtx | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = useCallback((message: string, type: 'success'|'error'|'info'='success') => {
    const id = Date.now().toString();
    setToasts(p => [...p, { id, message, type }]);
    setTimeout(() => { setToasts(p => p.map(t => t.id===id ? {...t,exiting:true} : t)); setTimeout(() => setToasts(p => p.filter(t => t.id!==id)), 250); }, 3000);
  }, []);
  const removeToast = useCallback((id: string) => { setToasts(p => p.map(t => t.id===id?{...t,exiting:true}:t)); setTimeout(() => setToasts(p => p.filter(t => t.id!==id)), 250); }, []);
  return <Ctx.Provider value={{toasts,addToast,removeToast}}>{children}</Ctx.Provider>;
}

export const useToast = () => { const c=useContext(Ctx); if(!c) throw new Error('no toast'); return c; };
