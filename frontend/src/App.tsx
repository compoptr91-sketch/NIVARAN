import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Layout
import Sidebar from './components/ui/Sidebar';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import Verify from './pages/Verify';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Home from './pages/Home';
import Complaints from './pages/Complaints';
import ComplaintDetail from './pages/ComplaintDetail';
import DepartmentDashboard from './pages/DepartmentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

// ─── Layouts ────────────────────────────────────────────────────────────────

/** App shell with sidebar — rendered only when logged in */
const AppLayout: React.FC = () => (
  <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
    <Sidebar />
    <main className="flex-1 overflow-y-auto">
      <Outlet />
    </main>
  </div>
);

// ─── Guards ─────────────────────────────────────────────────────────────────

/** Redirect to /login if not authenticated */
const RequireAuth: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Loading</span>
        </div>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

/** Redirect to / if already authenticated */
const RequireGuest: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
      </div>
    );
  }

  return user ? <Navigate to="/" replace /> : <Outlet />;
};

/** Redirect non-admin/officer users from protected admin routes */
const RequireOfficer: React.FC = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'USER') return <Navigate to="/" replace />;
  return <Outlet />;
};

// ─── App ────────────────────────────────────────────────────────────────────

const AppRoutes: React.FC = () => (
  <Routes>
    {/* Guest-only routes (redirect to / if logged in) */}
    <Route element={<RequireGuest />}>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/verify-otp" element={<Verify />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
    </Route>

    {/* Protected routes (redirect to /login if not logged in) */}
    <Route element={<RequireAuth />}>
      <Route element={<AppLayout />}>
        {/* Citizen Home (Submit complaint) */}
        <Route path="/" element={<Home />} />

        {/* Complaints queue / my list */}
        <Route path="/complaints" element={<Complaints />} />
        <Route path="/complaints/:id" element={<ComplaintDetail />} />

        {/* Profile / Settings */}
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />

        {/* Admin-only routes */}
        <Route element={<RequireOfficer />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/department" element={<DepartmentDashboard />} />
        </Route>
      </Route>
    </Route>

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);


// ─── Root ────────────────────────────────────────────────────────────────────

const App: React.FC = () => (
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>
);

export default App;
