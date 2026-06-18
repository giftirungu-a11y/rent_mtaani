import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, ArrowRight, CheckCircle2, Home } from 'lucide-react';

export default function VerifyEmailPage() {
  const nav = useNavigate(); const loc = useLocation();
  const { verifyEmail, genEmailOtp, pendingUserId, getUser } = useAuth();
  const s = loc.state as any;
  const uid = s?.userId || pendingUserId;
  const initEmail = s?.email || (uid ? getUser(uid)?.email : '');
  // name available if needed later
  void (s?.name || (uid ? getUser(uid)?.name : ''));
  const initCode = s?.emailCode || (uid ? genEmailOtp(uid) : '');
  const [code, setCode] = useState(['','','','','','']);
  const [error, setError] = useState(''); const [ok, setOk] = useState(false); const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60); const [curCode, setCurCode] = useState(initCode);
  const refs = useRef<(HTMLInputElement|null)[]>([]);
  useEffect(()=>{if(!uid){nav('/signup');return}const t=setInterval(()=>setTimer(p=>p>0?p-1:0),1000);return()=>clearInterval(t)},[uid,nav]);
  useEffect(()=>{refs.current[0]?.focus()},[]);
  const ch=(i:number,v:string)=>{if(!/^\d*$/.test(v))return;const n=[...code];n[i]=v.slice(-1);setCode(n);if(v&&i<5)refs.current[i+1]?.focus()};
  const kd=(i:number,e:React.KeyboardEvent)=>{if(e.key==='Backspace'&&!code[i]&&i>0)refs.current[i-1]?.focus();if(e.key==='Enter')doVerify()};
  const paste=(e:React.ClipboardEvent)=>{e.preventDefault();const p=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);if(p.length===6){setCode(p.split(''));refs.current[5]?.focus()}};
  const doVerify=async()=>{const c=code.join('');if(c.length!==6){setError('Enter the full code.');return}setLoading(true);setError('');await new Promise(r=>setTimeout(r,500));const res=verifyEmail(uid!,c);setLoading(false);if(res.ok){setOk(true);setTimeout(()=>nav('/login'),1500)}else setError(res.msg)};
  const resend=()=>{if(timer>0)return;const n=genEmailOtp(uid!);setCurCode(n);setTimer(60);setCode(['','','','','','']);setError('');refs.current[0]?.focus()};
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-5">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-6"><div className="w-9 h-9 bg-clay rounded-lg flex items-center justify-center"><Home className="w-4 h-4 text-white"/></div><span className="font-serif text-xl text-umber">rent mtaani</span></div>
        <div className="flex items-center justify-center gap-3 mb-5 text-[11px]">
          {[{l:'Phone',done:true},{l:'Email',active:true},{l:'Done'}].map((s,i)=>(
            <div key={i} className="flex items-center gap-1.5">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${s.done?'bg-clay text-white':s.active?'bg-clay text-white':'bg-sand text-umber/25'}`}>{s.done?<CheckCircle2 className="w-3 h-3"/>:i+1}</div>
              <span className={s.done||s.active?'text-clay font-medium':'text-umber/25'}>{s.l}</span>
              {i<2&&<div className={`w-5 h-px ${s.done?'bg-clay':'bg-sand'}`}/>}
            </div>
          ))}
        </div>
        <div className="bg-white rounded-2xl border border-sand/70 p-6">
          {ok?(
            <div className="text-center py-3 anim-scale"><CheckCircle2 className="w-12 h-12 text-clay mx-auto mb-2"/><h2 className="font-serif text-lg text-umber">You're all set!</h2><p className="text-sm text-umber/35">Redirecting to sign in...</p></div>
          ):(
            <>
              <div className="text-center mb-5"><div className="w-11 h-11 bg-clay-light rounded-xl flex items-center justify-center mx-auto mb-2"><Mail className="w-5 h-5 text-clay"/></div><h1 className="font-serif text-lg text-umber">Verify email</h1><p className="text-sm text-umber/35 mt-1">Code sent to <span className="font-medium text-umber/50">{initEmail}</span></p></div>
              <div className="mb-4 p-2.5 bg-clay-light/40 border border-clay/10 rounded-lg"><p className="text-[11px] text-umber/40">Your code:</p><p className="text-lg font-bold text-umber tracking-[0.3em]">{curCode}</p></div>
              {error&&<div className="mb-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 text-center">{error}</div>}
              <div className="flex justify-center gap-1.5 mb-4">{code.map((d,i)=><input key={i} ref={el=>{refs.current[i]=el}} type="text" inputMode="numeric" maxLength={1} value={d} onChange={e=>ch(i,e.target.value)} onKeyDown={e=>kd(i,e)} onPaste={i===0?paste:undefined} className={`w-9 h-11 text-center text-base font-semibold border-2 rounded-lg ${d?'border-clay/30 bg-clay-light/20 text-umber':'border-sand bg-cream text-umber'} focus:border-clay focus:ring-2 focus:ring-clay/10`}/>)}</div>
              <button onClick={doVerify} disabled={loading||code.join('').length<6} className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white bg-clay hover:bg-clay-dark rounded-lg disabled:opacity-40">{loading?<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>:<>Verify <ArrowRight className="w-4 h-4"/></>}</button>
              <p className="mt-3 text-center text-xs text-umber/25">{timer>0?`Resend in ${timer}s`:<button onClick={resend} className="text-clay font-medium">Resend</button>}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
