import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/AppContext';
import { Eye, EyeOff, LogIn, AlertCircle, Home } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const nav = useNavigate();
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedInput = id.trim();
  const isPhone = /^[0-9]{10}$/.test(trimmedInput);
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedInput);
  
  if (!isPhone && !isEmail) {
    setError('Please enter a valid phone number (10 digits) or email address');
    return;
  }
  
  if (!pw.trim()) {
    setError('Please enter your password');
    return;
  }
  setLoading(true);
    if (!id.trim()) { setError('Enter your email or phone.'); return; }
    if (!pw) { setError('Enter your password.'); return; }
    setLoading(true); setError('');
    await new Promise(r => setTimeout(r, 500));
    const res = await login(id.trim(), pw);
    setLoading(false);
    if (res.ok) { addToast(res.msg); nav('/dashboard'); }
    else if (res.needVerify) { nav('/verify-phone', { state: { returning: true } }); }
    else setError(res.msg);
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-5">
      <div className="w-full max-w-[380px]">
        <div className="flex items-center justify-center gap-2 mb-10">
          <div className="w-9 h-9 bg-clay rounded-lg flex items-center justify-center"><Home className="w-4 h-4 text-white" /></div>
          <span className="font-serif text-xl text-umber">rent mtaani</span>
        </div>

        <h1 className="font-serif text-3xl text-umber text-center mb-1">Sign in</h1>
        <p className="text-sm text-umber/40 text-center mb-7">Enter your credentials to continue.</p>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 flex items-center gap-2"><AlertCircle className="w-4 h-4 flex-shrink-0" />{error}</div>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-umber/50 mb-1">Email or Phone</label>
            <input type="text" value={id} onChange={e => setId(e.target.value)} placeholder="john@example.com or 0712345678"
              className="w-full px-3 py-2.5 bg-white border border-sand rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 focus:border-clay" />
          </div>
          <div>
            <label className="block text-xs font-medium text-umber/50 mb-1">Password</label>
            <div className="relative">
              <input type={show ? 'text' : 'password'} value={pw} onChange={e => setPw(e.target.value)} placeholder="Your password"
                className="w-full px-3 pr-10 py-2.5 bg-white border border-sand rounded-lg text-sm placeholder:text-umber/20 focus:ring-2 focus:ring-clay/15 focus:border-clay" />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-umber/25 hover:text-umber/50">
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-clay hover:bg-clay-dark rounded-lg transition-colors disabled:opacity-50">
            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><LogIn className="w-4 h-4" /> Sign In</>}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-sand/50 text-center">
          <p className="text-sm text-umber/35">Don't have an account? <Link to="/signup" className="text-clay font-semibold hover:text-clay-dark">Create one</Link></p>
        </div>

        <p className="mt-8 text-center text-[11px] text-umber/20">Need help? 0718411528</p>
      </div>
    </div>
  );
}
