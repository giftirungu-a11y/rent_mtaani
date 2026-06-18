import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();

  const hideOn = ['/login', '/signup', '/verify-phone', '/verify-email'];
  if (hideOn.includes(loc.pathname)) return null;

  return (
    <nav className="sticky top-0 z-40 bg-cream/90 backdrop-blur-md border-b border-sand/60">
      <div className="max-w-5xl mx-auto px-5 flex items-center justify-between h-14">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2">
          <div className="w-8 h-8 bg-clay rounded-lg flex items-center justify-center">
            <Home className="w-4 h-4 text-white" />
          </div>
          <span className="font-serif text-lg text-umber">rent mtaani</span>
        </Link>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <span className="text-sm text-umber/60 hidden sm:inline">{user?.name}</span>
              <button
                onClick={() => { logout(); nav('/'); }}
                className="flex items-center gap-1.5 text-sm text-umber/50 hover:text-clay-dark transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-umber/60 hover:text-umber transition-colors">Sign in</Link>
              <Link to="/signup" className="text-sm font-semibold text-white bg-clay hover:bg-clay-dark px-4 py-2 rounded-lg transition-colors">Get started</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
