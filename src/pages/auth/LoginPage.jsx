import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  KeyRound,
  Info
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { t } = useTranslation();
  const { login, quickDemoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOtpFlow, setIsOtpFlow] = useState(false);
  const [phone, setPhone] = useState('9876543210'); // Default to demo farmer
  const [password, setPassword] = useState('farmdirect123');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Redirect target after login
  const from = location.state?.from?.pathname;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (isOtpFlow) {
      if (!otp) {
        toast.error('Please enter the OTP. Use demo OTP 123456.');
        return;
      }
      if (otp !== '123456') {
        toast.error('Invalid Demo OTP! Please use 123456 for this prototype.');
        return;
      }
    } else {
      if (!password || password.length < 4) {
        toast.error('Please enter a valid password.');
        return;
      }
    }

    setLoading(true);
    try {
      const user = await login({ phone, password });
      const target =
        from ||
        (user.role === 'farmer'
          ? '/farmer/dashboard'
          : user.role === 'buyer'
          ? '/buyer/dashboard'
          : user.role === 'admin'
          ? '/admin/dashboard'
          : '/');
      navigate(target, { replace: true });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (role) => {
    setLoading(true);
    try {
      const user = await quickDemoLogin(role);
      const target =
        role === 'farmer'
          ? '/farmer/dashboard'
          : role === 'buyer'
          ? '/buyer/dashboard'
          : '/admin/dashboard';
      navigate(target);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-primary-800 flex items-center justify-center text-white shadow-sm">
            <Sprout className="w-7 h-7 text-secondary" />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-farm-dark tracking-tight">
          {t('auth.loginTitle', 'Welcome Back')}
        </h2>
        <p className="text-xs sm:text-sm text-farm-muted">
          {t('auth.loginSubtitle', 'Access your farm direct trade dashboard')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md space-y-6">
        
        {/* Main Card */}
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-farm-border shadow-farm-md space-y-6">
          
          {/* Method Toggle: Password vs Demo OTP */}
          <div className="flex bg-farm-bg p-1 rounded-xl border border-farm-border">
            <button
              type="button"
              onClick={() => setIsOtpFlow(false)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                !isOtpFlow ? 'bg-primary-800 text-white shadow-sm' : 'text-farm-muted hover:text-farm-dark'
              }`}
            >
              Password Login
            </button>
            <button
              type="button"
              onClick={() => {
                setIsOtpFlow(true);
                setOtpSent(true);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                isOtpFlow ? 'bg-primary-800 text-white shadow-sm' : 'text-farm-muted hover:text-farm-dark'
              }`}
            >
              Demo OTP Login
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Phone */}
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1.5">
                {t('auth.phone', 'Mobile Number')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-xs font-bold text-farm-muted">
                  +91
                </div>
                <input
                  type="tel"
                  maxLength="10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder={t('auth.phonePlaceholder', 'Enter 10-digit mobile number')}
                  className="w-full pl-11 pr-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                  required
                />
              </div>
            </div>

            {/* Password OR OTP */}
            {!isOtpFlow ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-farm-dark">
                    {t('auth.password', 'Password')}
                  </label>
                  <span className="text-[11px] text-primary-800 hover:underline cursor-pointer">
                    Forgot Password?
                  </span>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-3 pr-10 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1.5">
                  {t('auth.enterOtp', 'Enter Demo OTP (Use 123456)')}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    maxLength="6"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-bold tracking-widest text-center text-primary-900 focus:ring-2 focus:ring-primary-700 outline-none"
                    required
                  />
                </div>
                <p className="text-[11px] text-amber-800 mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3 text-amber-700 shrink-0" />
                  Development demo OTP: enter <strong>123456</strong> to proceed.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-800 hover:bg-primary-900 text-white font-bold text-sm rounded-xl shadow-farm-sm hover:shadow-farm-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>{t('auth.submit', 'Continue')}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Login Cards */}
          <div className="pt-4 border-t border-farm-border space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-farm-muted block text-center">
              {t('auth.demoAccounts', '⚡ 1-Click Quick Demo Login')}
            </span>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('farmer')}
                className="w-full px-3 py-2 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-200 text-emerald-900 text-xs font-bold rounded-xl flex items-center justify-between transition-colors"
              >
                <span>🌾 Login as Farmer (Ramesh Gowda)</span>
                <span className="text-[10px] bg-emerald-200 px-1.5 py-0.5 rounded text-emerald-950">Mandya</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('buyer')}
                className="w-full px-3 py-2 bg-blue-50 hover:bg-blue-100/70 border border-blue-200 text-blue-900 text-xs font-bold rounded-xl flex items-center justify-between transition-colors"
              >
                <span>🛒 Login as Buyer (Priya Foods Ltd)</span>
                <span className="text-[10px] bg-blue-200 px-1.5 py-0.5 rounded text-blue-950">Bengaluru</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="w-full px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 text-xs font-bold rounded-xl flex items-center justify-between transition-colors"
              >
                <span>⚖️ Login as APMC Oversight Admin</span>
                <span className="text-[10px] bg-slate-300 px-1.5 py-0.5 rounded text-slate-900">Admin</span>
              </button>
            </div>
          </div>

          <div className="text-center pt-2 text-xs text-farm-muted">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-primary-800 hover:underline">
              Register here
            </Link>
          </div>

        </div>

      </div>
    </div>
  );
}
