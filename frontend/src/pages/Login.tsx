import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, Mail, User, Building2, ShieldCheck } from 'lucide-react';

type LoginMode = 'citizen' | 'department' | 'admin';

const DEPARTMENTS = [
  'SHO',
  'Circle Officer',
  'Cyber Cell',
  'Women Help Desk',
  'Anti-Corruption Unit',
  'District SSP Office',
];

const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loginMode, setLoginMode] = useState<LoginMode>('citizen');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      const type = loginMode === 'admin' ? 'ADMIN' : loginMode === 'department' ? 'DEPARTMENT' : 'USER';
      await login(email, password, type);
      // Route based on role from JWT (stored in user context after login)
      // We immediately read the updated user from AuthContext via navigate
      if (loginMode === 'admin') {
        navigate('/admin');
      } else if (loginMode === 'department') {
        navigate('/department');
      } else {
        navigate('/complaints');
      }
    } catch (err: any) {
      let msg = err.response?.data?.message || err.message || 'Login failed';
      
      // Attempt to parse Zod error JSON string array from the backend
      try {
        if (typeof msg === 'string' && msg.startsWith('[') && msg.endsWith(']')) {
          const parsed = JSON.parse(msg);
          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].message) {
            msg = parsed[0].message;
          }
        }
      } catch (e) {
        // Ignore JSON parse errors, it's just a normal string
      }

      // Provide role-specific error messages for incorrect credentials
      if (
        msg === 'Invalid credentials' || 
        msg.toLowerCase().includes('invalid credentials') || 
        msg.includes('401')
      ) {
        const roleStr = loginMode === 'citizen' ? 'Citizen' : loginMode === 'department' ? 'Department' : 'Admin';
        msg = `Incorrect ${roleStr} Login ID or Password`;
      }

      if (msg.toLowerCase().includes('unverified')) {
        setError(msg);
        setTimeout(() => {
          navigate('/verify-otp', { state: { email, purpose: 'signup' } });
        }, 1500);
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const modeConfig = {
    citizen: {
      icon: <User className="w-5 h-5" />,
      label: 'Citizen Login',
      color: 'from-blue-600 to-blue-800',
      accent: 'blue',
      desc: 'Submit & track your grievances',
    },
    department: {
      icon: <Building2 className="w-5 h-5" />,
      label: 'Department Login',
      color: 'from-amber-600 to-orange-700',
      accent: 'amber',
      desc: 'Resolve assigned complaints',
    },
    admin: {
      icon: <ShieldCheck className="w-5 h-5" />,
      label: 'Admin Login',
      color: 'from-purple-600 to-purple-900',
      accent: 'purple',
      desc: 'Full system administration',
    },
  };

  const currentMode = modeConfig[loginMode];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-white/10 backdrop-blur rounded-2xl mb-4 text-white border border-white/20">
            <Shield className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">NIVARAN</h1>
          <p className="text-sm text-slate-400 mt-1">UP Police Smart Grievance Management System</p>
        </div>

        {/* Role Selector */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-2 mb-6 flex gap-1">
          {(Object.keys(modeConfig) as LoginMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              id={`login-mode-${mode}`}
              onClick={() => setLoginMode(mode)}
              className={`flex-1 flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                loginMode === mode
                  ? 'bg-white text-slate-900 shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className={loginMode === mode ? 'text-slate-700' : ''}>{modeConfig[mode].icon}</span>
              <span className="text-[10px] leading-tight text-center">{modeConfig[mode].label}</span>
            </button>
          ))}
        </div>

        {/* Login Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-2xl">
          {/* Mode Header */}
          <div className={`flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${currentMode.color} text-white mb-6`}>
            <div className="p-1.5 bg-white/20 rounded-lg">{currentMode.icon}</div>
            <div>
              <p className="font-bold text-sm">{currentMode.label}</p>
              <p className="text-[11px] text-white/80">{currentMode.desc}</p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-5 p-3 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 transition-colors"
                  placeholder={
                    loginMode === 'citizen'
                      ? 'citizen@example.com'
                      : loginMode === 'department'
                      ? 'officer@uppolice.gov.in'
                      : 'admin@nivaran.gov.in'
                  }
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">Password</label>
                {loginMode === 'citizen' && (
                  <Link to="/forgot-password" className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                    Forgot Password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400 dark:focus:border-slate-500 transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className={`w-full bg-gradient-to-r ${currentMode.color} hover:opacity-90 text-white py-3 rounded-lg text-sm font-bold transition-all shadow-md disabled:opacity-50 flex items-center justify-center gap-2 mt-2 cursor-pointer`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Logging in...
                </>
              ) : (
                `Login as ${currentMode.label.split(' ')[0]}`
              )}
            </button>
          </form>

          {/* Footer — only for Citizen */}
          {loginMode === 'citizen' && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
              Don't have an account?{' '}
              <Link to="/signup" className="font-semibold text-slate-800 dark:text-slate-200 hover:underline">
                Register Now
              </Link>
            </div>
          )}

          {loginMode !== 'citizen' && (
            <div className="mt-5 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs text-slate-500 border border-slate-100 dark:border-slate-800">
              <span className="font-semibold text-slate-600 dark:text-slate-400">Note:</span>{' '}
              {loginMode === 'department'
                ? 'Department accounts are created by the system administrator. Contact admin if you need access.'
                : 'Admin accounts are restricted. Contact system administrator for access.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
