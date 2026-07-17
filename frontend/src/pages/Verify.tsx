import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../APIs/auth.api';
import { Shield, Mail, Key } from 'lucide-react';

const Verify: React.FC = () => {
  const { verifyOtp } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const stateEmail = location.state?.email || '';
  const statePurpose = location.state?.purpose || 'signup'; // 'signup' | 'reset'

  const [email, setEmail] = useState(stateEmail);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim() || !otp.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(email.trim(), otp.trim(), statePurpose);
      setSuccess('Verification successful!');
      setTimeout(() => {
        if (statePurpose === 'signup') {
          navigate('/complaints');
        } else {
          // Redirect to password reset page
          navigate('/reset-password', { state: { email, otp } });
        }
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      setError('Please enter your email to resend OTP.');
      return;
    }
    setError('');
    setSuccess('');
    try {
      await authApi.resendOtp(email.trim(), statePurpose);
      setSuccess('A fresh OTP has been sent to your email.');
      setResendTimer(60);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to resend OTP');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 shadow-sm">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-4 text-slate-800 dark:text-slate-100">
            <Key className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">OTP Verification</h2>
          <p className="text-sm text-slate-500 mt-1 text-center">
            {statePurpose === 'signup' ? 'Verify your NIVARAN account' : 'Verify password reset'}
          </p>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mb-6 p-4 text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded-lg border border-rose-100 dark:border-rose-900/50">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-100 dark:border-emerald-900/50">
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {!stateEmail && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm focus:outline-none focus:border-slate-400 dark:focus:border-slate-700 transition-colors"
                  placeholder="ramesh@domain.com"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Enter 6-Digit OTP</label>
            <input
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              className="w-full text-center tracking-[1em] font-mono py-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-lg focus:outline-none focus:border-slate-400 dark:focus:border-slate-700 transition-colors"
              placeholder="000000"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-950 py-3 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        {/* Resend Action */}
        <div className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-6 text-center">
          {resendTimer > 0 ? (
            <p className="text-xs text-slate-500">Resend code in {resendTimer}s</p>
          ) : (
            <button
              onClick={handleResend}
              className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:underline"
            >
              Resend OTP Code
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Verify;
