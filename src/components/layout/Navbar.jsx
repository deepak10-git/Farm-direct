import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppLanguage } from '../../contexts/LanguageContext';
import { useFavorites } from '../../contexts/FavoritesContext';
import {
  Sprout,
  Menu,
  X,
  Bell,
  Heart,
  Globe,
  ChevronDown,
  User,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  PackageCheck,
  ShoppingBag
} from 'lucide-react';
import SearchBar from '../common/SearchBar';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const { user, role, logout } = useAuth();
  const { currentLang, changeLanguage, languages, t } = useAppLanguage();
  const { count: favCount } = useFavorites();
  const navigate = useNavigate();

  const langRef = useRef(null);
  const userRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setLangDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getDashboardPath = () => {
    if (role === 'farmer') return '/farmer/dashboard';
    if (role === 'buyer') return '/buyer/dashboard';
    if (role === 'admin') return '/admin/dashboard';
    return '/profile';
  };

  const navLinkClasses = ({ isActive }) =>
    `px-2.5 xl:px-3.5 py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
      isActive
        ? 'text-primary-800 bg-primary-50 font-bold'
        : 'text-farm-muted hover:text-primary-800 hover:bg-gray-100/60'
    }`;

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-farm-border shadow-farm-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-3">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-primary-800 flex items-center justify-center text-white shadow-sm group-hover:bg-primary-900 transition-colors">
              <Sprout className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-primary-900 flex items-center">
                Farm<span className="text-secondary">Direct</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider font-semibold text-farm-muted -mt-1 hidden sm:block">
                Direct Farmer Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-0.5 xl:gap-1 shrink-0">
            <NavLink to="/" className={navLinkClasses}>
              {t('nav.home', 'Home')}
            </NavLink>
            <NavLink to="/marketplace" className={navLinkClasses}>
              {t('nav.marketplace', 'Marketplace')}
            </NavLink>
            <NavLink to="/mandi" className={navLinkClasses}>
              {t('nav.mandi', 'Mandi Prices')}
            </NavLink>
            <NavLink to="/about" className={navLinkClasses}>
              {t('nav.about', 'About Us')}
            </NavLink>
          </div>

          {/* Desktop Inline Search Bar */}
          <div className="hidden lg:block flex-1 max-w-xs xl:max-w-sm min-w-[180px]">
            <SearchBar variant="navbar" />
          </div>

          {/* Right Action Icons & Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            
            {/* Language Selector */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-farm-border text-farm-dark text-xs sm:text-sm font-medium hover:bg-gray-50 transition-colors"
                aria-label="Change language"
              >
                <Globe className="w-4 h-4 text-primary-800" />
                <span className="uppercase font-semibold tracking-wide">
                  {currentLang}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white rounded-xl shadow-farm-lg border border-farm-border py-1.5 z-50 animate-fadeIn">
                  <div className="px-3 py-1 text-[11px] font-bold text-farm-muted uppercase tracking-wider border-b border-gray-100">
                    Select Language
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        changeLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs sm:text-sm flex items-center justify-between hover:bg-primary-50 transition-colors ${
                        currentLang === lang.code
                          ? 'text-primary-800 font-bold bg-primary-50/60'
                          : 'text-farm-dark'
                      }`}
                    >
                      <span>{lang.native}</span>
                      <span className="text-[11px] text-farm-muted font-normal uppercase">
                        {lang.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Saved produce favorites */}
            <Link
              to="/buyer/favorites"
              className="relative p-2 rounded-lg text-farm-muted hover:text-red-600 hover:bg-red-50 transition-colors"
              title="Saved Crops"
            >
              <Heart className="w-5 h-5" />
              {favCount > 0 && (
                <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {favCount}
                </span>
              )}
            </Link>

            {/* Notifications (if logged in) */}
            {user && (
              <Link
                to="/notifications"
                className="relative p-2 rounded-lg text-farm-muted hover:text-primary-800 hover:bg-primary-50 transition-colors"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 bg-secondary text-white text-[9px] font-bold rounded-full h-2 w-2 ring-2 ring-white"></span>
              </Link>
            )}

            {/* User authentication actions */}
            {user ? (
              <div className="relative" ref={userRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-farm-border bg-white hover:bg-gray-50 transition-colors"
                >
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1544717302-de2939b7ef71?auto=format&fit=crop&w=150&q=80'}
                    alt={user.name}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-primary-200"
                  />
                  <div className="hidden xl:flex flex-col text-left">
                    <span className="text-xs font-bold text-farm-dark truncate max-w-[120px]">
                      {user.name}
                    </span>
                    <span className="text-[10px] font-semibold uppercase text-primary-700">
                      {role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500 hidden sm:block" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-farm-lg border border-farm-border py-2 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs text-farm-muted">Signed in as</p>
                      <p className="text-sm font-bold text-farm-dark truncate">{user.name}</p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-primary-100 text-primary-900">
                        {role} Account
                      </span>
                    </div>

                    <Link
                      to={getDashboardPath()}
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-farm-dark hover:bg-primary-50 hover:text-primary-800 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-primary-800" />
                      Dashboard
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-farm-dark hover:bg-primary-50 hover:text-primary-800 transition-colors"
                    >
                      <User className="w-4 h-4 text-primary-800" />
                      Profile Settings
                    </Link>

                    {role === 'farmer' && (
                      <Link
                        to="/farmer/add-crop"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-farm-dark hover:bg-primary-50 hover:text-primary-800 transition-colors"
                      >
                        <PackageCheck className="w-4 h-4 text-primary-800" />
                        List New Crop
                      </Link>
                    )}

                    {role === 'buyer' && (
                      <Link
                        to="/buyer/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-farm-dark hover:bg-primary-50 hover:text-primary-800 transition-colors"
                      >
                        <ShoppingBag className="w-4 h-4 text-primary-800" />
                        My Orders
                      </Link>
                    )}

                    <div className="border-t border-gray-100 mt-2 pt-1">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        {t('nav.logout', 'Sign Out')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-primary-800 hover:bg-primary-50 rounded-lg transition-colors"
                >
                  {t('nav.login', 'Login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold bg-primary-800 text-white rounded-lg hover:bg-primary-900 shadow-sm transition-all"
                >
                  {t('nav.register', 'Register')}
                </Link>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-farm-muted hover:text-farm-dark hover:bg-gray-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Always-Visible Search Bar */}
        <div className="lg:hidden pb-3 pt-0.5">
          <SearchBar variant="navbar" onNavigate={() => setMobileMenuOpen(false)} />
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-farm-border px-4 pt-2 pb-6 space-y-2 animate-fadeIn">
          <NavLink
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-lg text-base font-semibold ${
                isActive ? 'bg-primary-50 text-primary-800' : 'text-farm-dark hover:bg-gray-50'
              }`
            }
          >
            {t('nav.home', 'Home')}
          </NavLink>
          <NavLink
            to="/marketplace"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-lg text-base font-semibold ${
                isActive ? 'bg-primary-50 text-primary-800' : 'text-farm-dark hover:bg-gray-50'
              }`
            }
          >
            {t('nav.marketplace', 'Marketplace')}
          </NavLink>
          <NavLink
            to="/mandi"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-lg text-base font-semibold ${
                isActive ? 'bg-primary-50 text-primary-800' : 'text-farm-dark hover:bg-gray-50'
              }`
            }
          >
            {t('nav.mandi', 'Mandi Prices')}
          </NavLink>
          <NavLink
            to="/about"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `block px-3 py-2.5 rounded-lg text-base font-semibold ${
                isActive ? 'bg-primary-50 text-primary-800' : 'text-farm-dark hover:bg-gray-50'
              }`
            }
          >
            {t('nav.about', 'About Us')}
          </NavLink>

          {user && (
            <div className="pt-3 border-t border-gray-100">
              <Link
                to={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2.5 text-base font-bold text-primary-800 bg-primary-50 rounded-lg"
              >
                <LayoutDashboard className="w-5 h-5" />
                {role.charAt(0).toUpperCase() + role.slice(1)} Dashboard
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
