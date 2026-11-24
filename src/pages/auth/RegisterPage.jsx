import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppLanguage } from '../../contexts/LanguageContext';
import { useTranslation } from 'react-i18next';
import {
  Sprout,
  User,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle,
  Globe
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const { languages } = useAppLanguage();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('farmer');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [location, setLocation] = useState('Mandya, Karnataka');
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error('Please enter your full name.');
      return;
    }
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!password || password.length < 6) {
      toast.error('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!agreeTerms) {
      toast.error('Please accept the Terms of Service to continue.');
      return;
    }

    setLoading(true);
    try {
      const newUser = await register({
        fullName,
        phone,
        password,
        role,
        location,
        preferredLanguage
      });

      const target = role === 'farmer' ? '/farmer/dashboard' : '/buyer/dashboard';
      navigate(target);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-primary-800 flex items-center justify-center text-white shadow-sm">
            <Sprout className="w-7 h-7 text-secondary" />
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-farm-dark tracking-tight">
          {t('auth.registerTitle', 'Create an Account')}
        </h2>
        <p className="text-xs sm:text-sm text-farm-muted">
          {t('auth.registerSubtitle', 'Join our network of farmers, retailers, and buyers')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-3xl border border-farm-border shadow-farm-md space-y-6">
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Role Selection */}
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-2 uppercase tracking-wide">
                {t('auth.role', 'Select Your Role')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole('farmer')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    role === 'farmer'
                      ? 'border-primary-800 bg-primary-50/70 text-primary-900 ring-2 ring-primary-700/20'
                      : 'border-farm-border bg-farm-bg text-farm-dark hover:border-gray-300'
                  }`}
                >
                  <span className="font-bold text-sm block">🌾 {t('auth.roleFarmer', 'Farmer / Producer')}</span>
                  <span className="text-[11px] text-farm-muted mt-0.5 block">List crops & set prices</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRole('buyer')}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    role === 'buyer'
                      ? 'border-blue-700 bg-blue-50/70 text-blue-900 ring-2 ring-blue-700/20'
                      : 'border-farm-border bg-farm-bg text-farm-dark hover:border-gray-300'
                  }`}
                >
                  <span className="font-bold text-sm block">🛒 {t('auth.roleBuyer', 'Buyer / Wholesaler')}</span>
                  <span className="text-[11px] text-farm-muted mt-0.5 block">Discover & order produce</span>
                </button>
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                {t('auth.fullName', 'Full Name')}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ramesh Gowda or Priya Sharma"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                required
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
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
                  placeholder="Enter 10-digit number"
                  className="w-full pl-11 pr-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                  required
                />
              </div>
            </div>

            {/* Preferred Language & Region */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  {t('auth.prefLanguage', 'Preferred Language')}
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs font-semibold text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                >
                  {languages.map((l) => (
                    <option key={l.code} value={l.code}>{l.native} ({l.label})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-farm-dark block mb-1">
                  District / Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Mandya, Karnataka"
                  className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-xs text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                {t('auth.password', 'Password')}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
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

            {/* Confirm Password */}
            <div>
              <label className="text-xs font-bold text-farm-dark block mb-1">
                {t('auth.confirmPassword', 'Confirm Password')}
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full px-3 py-2.5 bg-farm-bg border border-farm-border rounded-xl text-sm text-farm-dark focus:ring-2 focus:ring-primary-700 outline-none"
                required
              />
            </div>

            {/* Terms checkbox */}
            <div className="flex items-start gap-2.5 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-0.5 rounded border-gray-300 text-primary-800 focus:ring-primary-700"
              />
              <label htmlFor="terms" className="text-xs text-farm-muted leading-tight">
                {t('auth.agreeTerms', 'I agree to the Terms of Service and Privacy Policy for direct agri trading')}
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary-800 hover:bg-primary-900 text-white font-bold text-sm rounded-xl shadow-farm-sm hover:shadow-farm-md transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Creating Account...</span>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2 text-xs text-farm-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-primary-800 hover:underline">
              Sign in here
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
