import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/AppContext';
import ToastContainer from './components/Toast';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import VerifyPhonePage from './pages/VerifyPhonePage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import Dashboard from './pages/Dashboard';
import HelpPage from './pages/HelpPage';
import { ReactNode } from 'react';

function Protected({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-cream flex items-center justify-center"><div className="w-5 h-5 border-2 border-sand border-t-clay rounded-full animate-spin"/></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace/>;
  return <>{children}</>;
}

function Public({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-cream flex items-center justify-center"><div className="w-5 h-5 border-2 border-sand border-t-clay rounded-full animate-spin"/></div>;
  if (isAuthenticated) return <Navigate to="/dashboard" replace/>;
  return <>{children}</>;
}

function Routes_() {
  return (
    <Routes>
      <Route path="/login" element={<Public><LoginPage/></Public>}/>
      <Route path="/signup" element={<Public><SignUpPage/></Public>}/>
      <Route path="/verify-phone" element={<VerifyPhonePage/>}/>
      <Route path="/verify-email" element={<VerifyEmailPage/>}/>
      <Route path="/dashboard" element={<Protected><Dashboard/></Protected>}/>
      <Route path="/help" element={<Protected><HelpPage/></Protected>}/>
      <Route path="*" element={<Navigate to="/login" replace/>}/>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ToastContainer/>
          <Routes_/>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
