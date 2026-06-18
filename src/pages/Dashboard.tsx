import { useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Calendar, Shield, LogOut, HelpCircle, ChevronRight } from 'lucide-react';

export default function Dashboard() {
  const { user, logout, isLoading } = useAuth();
  const navigate = useNavigate();

  // Handle logout with error handling
  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }, [logout, navigate]);

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-sand border-t-clay rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Format dates
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const joinedDate = user.createdAt 
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : 'N/A';

  const firstName = user.name?.split(' ')[0] || 'there';

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-sand/50">
        <div className="max-w-xl mx-auto px-5 py-5">
          <p className="text-sm text-umber/35">{today}</p>
          <h1 className="font-serif text-2xl text-umber mt-0.5">Hey, {firstName}</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-xl mx-auto px-5 py-5 space-y-3">
        {/* Verified Badge */}
        <div className="p-3.5 bg-white rounded-xl border border-sand/50 flex items-center gap-3">
          <div className="w-8 h-8 bg-clay-light rounded-lg flex items-center justify-center">
            <Shield className="w-4 h-4 text-clay" />
          </div>
          <div>
            <p className="text-sm font-medium text-umber">Verified</p>
            <p className="text-xs text-umber/35">Phone & email confirmed</p>
          </div>
        </div>

        {/* Account Info */}
        <div className="bg-white rounded-xl border border-sand/50 divide-y divide-sand/30">
          <div className="px-4 py-2.5 flex items-center gap-3">
            <User className="w-4 h-4 text-umber/25" />
            <div>
              <p className="text-[10px] text-umber/25 uppercase tracking-wider">Name</p>
              <p className="text-sm text-umber">{user.name || 'N/A'}</p>
            </div>
          </div>
          <div className="px-4 py-2.5 flex items-center gap-3">
            <Mail className="w-4 h-4 text-umber/25" />
            <div>
              <p className="text-[10px] text-umber/25 uppercase tracking-wider">Email</p>
              <p className="text-sm text-umber">{user.email || 'N/A'}</p>
            </div>
          </div>
          <div className="px-4 py-2.5 flex items-center gap-3">
            <Phone className="w-4 h-4 text-umber/25" />
            <div>
              <p className="text-[10px] text-umber/25 uppercase tracking-wider">Phone</p>
              <p className="text-sm text-umber">{user.phone || 'N/A'}</p>
            </div>
          </div>
          <div className="px-4 py-2.5 flex items-center gap-3">
            <Calendar className="w-4 h-4 text-umber/25" />
            <div>
              <p className="text-[10px] text-umber/25 uppercase tracking-wider">Joined</p>
              <p className="text-sm text-umber">{joinedDate}</p>
            </div>
          </div>
        </div>

        {/* Help Link */}
        <Link 
          to="/help" 
          className="block bg-white rounded-xl border border-sand/50 p-3.5 hover:border-clay/30 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-clay-light rounded-lg flex items-center justify-center">
                <HelpCircle className="w-4 h-4 text-clay" />
              </div>
              <div>
                <p className="text-sm font-medium text-umber">Help & Setup</p>
                <p className="text-xs text-umber/35">Database setup, FAQs, contact</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-umber/15 group-hover:text-clay/50 transition-colors" />
          </div>
        </Link>

        {/* Sign Out Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-1.5 py-3 text-sm text-umber/25 hover:text-red-500 transition-colors"
        >
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </div>
  );
}