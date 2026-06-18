import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, HelpCircle, Mail, Shield, Phone, Lock, Server, UserCheck } from 'lucide-react';

export default function HelpPage() {
  const { user, isLoading } = useAuth();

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

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-white border-b border-sand/50">
        <div className="max-w-xl mx-auto px-5 py-4">
          <Link 
            to="/dashboard" 
            className="inline-flex items-center gap-2 text-sm text-umber/35 hover:text-umber transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="font-serif text-2xl text-umber mt-1">Help & Support</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-xl mx-auto px-5 py-5 space-y-3">
        {/* Welcome Card */}
        <div className="bg-white rounded-xl border border-sand/50 p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-clay-light rounded-lg flex items-center justify-center flex-shrink-0">
              <HelpCircle className="w-5 h-5 text-clay" />
            </div>
            <div>
              <p className="text-sm font-medium text-umber">How can we help?</p>
              <p className="text-xs text-umber/35 mt-0.5">
                Contact our support team for any assistance.
              </p>
            </div>
          </div>
        </div>

        {/* Trust Center */}
        <div className="bg-white rounded-xl border border-sand/50 overflow-hidden">
          <div className="p-4 border-b border-sand/30">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-clay" />
              <h2 className="text-sm font-semibold text-umber">Trust Center</h2>
            </div>
          </div>
          
          <div className="divide-y divide-sand/30">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <Lock className="w-4 h-4 text-clay flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-umber">Data Security</p>
                  <p className="text-xs text-umber/35 mt-0.5">
                    All data is encrypted and securely stored. We use industry-standard security practices.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-start gap-3">
                <Server className="w-4 h-4 text-clay flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-umber">Infrastructure</p>
                  <p className="text-xs text-umber/35 mt-0.5">
                    Our platform runs on secure, redundant servers with 99.9% uptime guarantee.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="flex items-start gap-3">
                <UserCheck className="w-4 h-4 text-clay flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-umber">Privacy Protection</p>
                  <p className="text-xs text-umber/35 mt-0.5">
                    We never share your data with third parties. Your information stays private.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-clay-light/20">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-clay flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-umber">Contact Trust & Safety Team</p>
                  <p className="text-xs text-umber/35 mt-0.5">
                    For security concerns, privacy questions, or trust-related issues:
                  </p>
                  <a 
                    href="mailto:irungugift7@gmail.com" 
                    className="inline-flex items-center gap-2 mt-2 text-sm text-clay hover:text-clay/70 transition-colors font-medium"
                  >
                    <Mail className="w-4 h-4" />
                    irungugift7@gmail.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Support */}
        <a 
          href="https://wa.me/254718411528?text=Hello%20I%20need%20help%20with%20my%20account" 
          target="_blank" 
          rel="noopener noreferrer"
          className="block bg-white rounded-xl border border-sand/50 p-4 hover:border-green-500/50 hover:bg-green-50/30 transition-all group"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-green-100 transition-colors">
              <Phone className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-umber">WhatsApp Support</p>
                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Live Chat</span>
              </div>
              <p className="text-xs text-umber/35 mt-0.5">
                Chat with us on WhatsApp for quick support:
              </p>
              <p className="text-sm text-green-600 font-medium mt-1">
                0718411528
              </p>
              <p className="text-xs text-umber/25 mt-1">
                Available Monday-Friday, 9AM-5PM EAT
              </p>
            </div>
          </div>
        </a>

        {/* Back to Dashboard */}
        <Link 
          to="/dashboard" 
          className="block text-center py-3 text-sm text-umber/25 hover:text-umber transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}