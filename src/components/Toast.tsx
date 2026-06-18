import { useToast } from '../context/AppContext';
import { CheckCircle2, XCircle, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (!toasts.length) return null;
  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-xs">
      {toasts.map(t => (
        <div key={t.id} className={`flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-sm ${t.exiting?'anim-toast-out':'anim-toast'} ${
          t.type==='success'?'bg-clay-light border-clay/20':t.type==='error'?'bg-red-50 border-red-200':'bg-blue-50 border-blue-200'
        }`}>
          {t.type==='success'&&<CheckCircle2 className="w-4 h-4 text-clay flex-shrink-0 mt-0.5"/>}
          {t.type==='error'&&<XCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5"/>}
          <p className={`text-sm font-medium flex-1 ${t.type==='success'?'text-umber':t.type==='error'?'text-red-700':'text-blue-700'}`}>{t.message}</p>
          <button onClick={()=>removeToast(t.id)} className="text-umber/20 hover:text-umber/40"><X className="w-3.5 h-3.5"/></button>
        </div>
      ))}
    </div>
  );
}
