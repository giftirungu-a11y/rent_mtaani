import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, ArrowRight, Home, Phone, Mail, Lock, UserCircle, Building2, Check, X, User } from 'lucide-react';

function pwStr(p:string){const c={length:p.length>=8,upper:/[A-Z]/.test(p),lower:/[a-z]/.test(p),number:/[0-9]/.test(p),special:/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p)};return{score:Object.values(c).filter(Boolean).length,checks:c}}

export default function SignUpPage() {
  const { signup, genPhoneOtp } = useAuth();
  const nav = useNavigate();
  const [step,setStep]=useState<1|2>(1);
  const [role,setRole]=useState<'student'|'landlord'|''>('');
  const [name,setName]=useState(''); const [email,setEmail]=useState(''); const [phone,setPhone]=useState('');
  const [password,setPassword]=useState(''); const [confirm,setConfirm]=useState('');
  const [showPw,setShowPw]=useState(false); const [showCo,setShowCo]=useState(false);
  const [agree,setAgree]=useState(false); const [loading,setLoading]=useState(false); const [error,setError]=useState('');

  const pw=useMemo(()=>pwStr(password),[password]);
  const matched=confirm.length>0&&password===confirm;
  const sL=pw.score<=2?'Weak':pw.score<=3?'Fair':pw.score<=4?'Good':'Strong';
  const sC=pw.score<=2?'bg-red-400':pw.score<=3?'bg-amber-400':pw.score<=4?'bg-clay':'bg-clay-dark';
  const fmt=(v:string)=>{const d=v.replace(/\D/g,'');return d.startsWith('254')?'0'+d.slice(3):d};

  const submit=async(e:React.FormEvent)=>{
    e.preventDefault();setError('');
    if(!name.trim()){setError('Enter your name.');return}
    if(!email.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){setError('Enter a valid email.');return}
    if(phone.length<10){setError('Enter a valid phone.');return}
    if(pw.score<4){setError('Password must meet all requirements.');return}
    if(!matched){setError('Passwords do not match.');return}
    if(!agree){setError('Agree to the Terms.');return}
    setLoading(true);await new Promise(r=>setTimeout(r,600));
    const res=signup({name:name.trim(),email:email.trim(),phone,password,role:role as 'student'|'landlord'});
    setLoading(false);
    if(res.ok&&res.userId){const otp=genPhoneOtp(res.userId);nav('/verify-phone',{state:{userId:res.userId,otp,phone,name:name.trim()}})}
    else setError(res.msg);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-5">
      <div className="w-full max-w-[400px]">
        <div className="flex items-center justify-center gap-2 mb-8"><div className="w-9 h-9 bg-clay rounded-lg flex items-center justify-center"><Home className="w-4 h-4 text-white"/></div><span className="font-serif text-xl text-umber">rent mtaani</span></div>
        <div className="bg-white rounded-2xl border border-sand/70 p-6">
          <h1 className="font-serif text-2xl text-umber mb-0.5">{step===1?'Create account':'Your details'}</h1>
          <p className="text-sm text-umber/40 mb-5">{step===1?'Pick your role.':'Fill in your info.'}</p>
          {error&&<div className="mb-4 p-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}
          {step===1?(
            <div className="anim-in">
              <div className="grid grid-cols-2 gap-3 mb-5">
                {[{v:'student' as const,I:UserCircle,l:'Student',d:'Looking for housing'},{v:'landlord' as const,I:Building2,l:'Landlord',d:'Listing property'}].map(r=>(
                  <button key={r.v} type="button" onClick={()=>setRole(r.v)} className={`p-5 rounded-xl border-2 text-center transition-all ${role===r.v?'border-clay bg-clay-light/40':'border-sand/50 hover:border-sand'}`}>
                    <r.I className={`w-7 h-7 mx-auto mb-2 ${role===r.v?'text-clay':'text-umber/25'}`}/>
                    <p className={`text-sm font-semibold ${role===r.v?'text-umber':'text-umber/40'}`}>{r.l}</p>
                    <p className="text-[11px] text-umber/25 mt-0.5">{r.d}</p>
                  </button>
                ))}
              </div>
              <button onClick={()=>{if(!role){setError('Pick a role.');return}setError('');setStep(2)}} className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-clay hover:bg-clay-dark rounded-lg transition-colors">Continue <ArrowRight className="w-4 h-4"/></button>
            </div>
          ):(
            <form onSubmit={submit} className="anim-in space-y-3">
              <div><label className="block text-xs font-medium text-umber/50 mb-1">Full Name</label><div className="relative"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-umber/20"/><input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="John Kamau" className="w-full pl-9 pr-3 py-2.5 bg-cream border border-sand rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 focus:border-clay"/></div></div>
              <div><label className="block text-xs font-medium text-umber/50 mb-1">Email</label><div className="relative"><Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-umber/20"/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="john@example.com" className="w-full pl-9 pr-3 py-2.5 bg-cream border border-sand rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 focus:border-clay"/></div></div>
              <div><label className="block text-xs font-medium text-umber/50 mb-1">Phone</label><div className="relative"><Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-umber/20"/><input type="tel" value={phone} onChange={e=>{const f=fmt(e.target.value);if(f.length<=10)setPhone(f)}} placeholder="0712345678" className="w-full pl-9 pr-3 py-2.5 bg-cream border border-sand rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 focus:border-clay"/></div><p className="mt-0.5 text-[11px] text-umber/20">We'll send a code via SMS.</p></div>
              <div>
                <label className="block text-xs font-medium text-umber/50 mb-1">Password</label>
                <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-umber/20"/><input type={showPw?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Strong password" className="w-full pl-9 pr-10 py-2.5 bg-cream border border-sand rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 focus:border-clay"/><button type="button" onClick={()=>setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-umber/25 hover:text-umber/50">{showPw?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}</button></div>
                {password.length>0&&(<div className="mt-2 space-y-1.5 anim-in"><div className="flex items-center gap-2"><div className="flex-1 h-1.5 bg-sand/40 rounded-full overflow-hidden"><div className={`h-full rounded-full transition-all ${sC}`} style={{width:`${(pw.score/5)*100}%`}}/></div><span className="text-[11px] text-umber/35">{sL}</span></div><div className="grid grid-cols-2 gap-x-3 gap-y-0.5">{[{l:'8+ chars',m:pw.checks.length},{l:'Uppercase',m:pw.checks.upper},{l:'Lowercase',m:pw.checks.lower},{l:'Number',m:pw.checks.number},{l:'Special char',m:pw.checks.special}].map((r,i)=><div key={i} className="flex items-center gap-1">{r.m?<Check className="w-3 h-3 text-clay"/>:<X className="w-3 h-3 text-umber/15"/>}<span className={`text-[11px] ${r.m?'text-clay':'text-umber/25'}`}>{r.l}</span></div>)}</div></div>)}
              </div>
              <div>
                <label className="block text-xs font-medium text-umber/50 mb-1">Confirm Password</label>
                <div className="relative"><Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-umber/20"/><input type={showCo?'text':'password'} value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Same password" className={`w-full pl-9 pr-10 py-2.5 border rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 transition-all ${confirm.length>0?matched?'bg-clay-light/20 border-clay/30':'bg-red-50/50 border-red-200':'bg-cream border-sand'}`}/><button type="button" onClick={()=>setShowCo(!showCo)} className="absolute right-3 top-1/2 -translate-y-1/2 text-umber/25 hover:text-umber/50">{showCo?<EyeOff className="w-4 h-4"/>:<Eye className="w-4 h-4"/>}</button></div>
                {confirm.length>0&&<p className={`mt-0.5 text-[11px] font-medium ${matched?'text-clay':'text-red-500'}`}>{matched?'✓ Match':'✗ No match'}</p>}
              </div>
              <div className="flex items-start gap-2 pt-0.5"><input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-sand text-clay focus:ring-clay cursor-pointer"/><span className="text-xs text-umber/35">I agree to the <span className="text-clay font-medium">Terms</span> and <span className="text-clay font-medium">Privacy Policy</span></span></div>
              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-clay hover:bg-clay-dark rounded-lg transition-colors disabled:opacity-50">{loading?<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>:<>Create Account <ArrowRight className="w-4 h-4"/></>}</button>
              <button type="button" onClick={()=>{setStep(1);setError('')}} className="w-full text-xs text-umber/25 hover:text-umber/40 py-1">← Back</button>
            </form>
          )}
        </div>
        <p className="mt-4 text-center text-xs text-umber/25">Have an account? <Link to="/login" className="text-clay font-medium">Sign in</Link></p>
      </div>
    </div>
  );
}
