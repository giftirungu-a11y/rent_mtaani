import { Link } from 'react-router-dom';
import { Home, ArrowRight, Phone, Mail } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <section className="relative pt-20 pb-24 sm:pt-28 sm:pb-36">
        <div className="absolute inset-0 bg-gradient-to-b from-clay-light/40 to-transparent" />
        <div className="relative max-w-2xl mx-auto px-5 text-center">
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] text-umber leading-[1.1] animate-fade-up opacity-0">
            Find safe student housing in your neighbourhood
          </h1>
          <p className="mt-5 text-umber/55 text-lg leading-relaxed animate-fade-up opacity-0 delay-100">
            Rent Mtaani connects Kenyan university students with verified landlords for off-campus housing. No scams. No guesswork.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 animate-fade-up opacity-0 delay-200">
            <Link to="/signup" className="group w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-clay hover:bg-clay-dark rounded-xl transition-colors">
              Create account <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link to="/login" className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-semibold text-umber border border-sand hover:bg-cream-dark rounded-xl transition-colors">
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 bg-white border-y border-sand/50">
        <div className="max-w-3xl mx-auto px-5">
          <h2 className="font-serif text-2xl text-umber text-center mb-10">How it works</h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { num: '1', title: 'Sign up', desc: 'Create an account as a student or landlord. Verify your phone and email.' },
              { num: '2', title: 'Get verified', desc: 'Phone and email confirmation ensures every user is real and accountable.' },
              { num: '3', title: 'Connect', desc: 'Students find housing. Landlords find tenants. Everything is transparent.' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="w-10 h-10 bg-clay-light text-clay rounded-full flex items-center justify-center mx-auto mb-3 text-sm font-bold">{s.num}</div>
                <h3 className="font-semibold text-umber">{s.title}</h3>
                <p className="mt-1.5 text-sm text-umber/50 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 bg-cream">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-7 h-7 bg-clay rounded-lg flex items-center justify-center"><Home className="w-3.5 h-3.5 text-white" /></div>
            <span className="font-serif text-umber">rent mtaani</span>
          </div>
          <div className="flex items-center justify-center gap-5 text-sm text-umber/40">
            <a href="tel:0718411528" className="flex items-center gap-1 hover:text-umber/60"><Phone className="w-3.5 h-3.5" />0718411528</a>
            <a href="mailto:support@rentmtaani.co.ke" className="flex items-center gap-1 hover:text-umber/60"><Mail className="w-3.5 h-3.5" />support@rentmtaani.co.ke</a>
          </div>
          <p className="mt-4 text-xs text-umber/25">&copy; {new Date().getFullYear()} Rent Mtaani. Nairobi, Kenya.</p>
        </div>
      </footer>
    </div>
  );
}
