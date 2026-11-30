import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { IndustrialIcon } from './IndustrialIcon';
import { AppIcon } from './AppIcon';
import { ThemeToggle } from './ThemeToggle';
import { useTranslation } from '../../context/LanguageContext';
import { useCustomerAuth } from '../../context/useCustomerAuth';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, setLang } = useTranslation();
  const { customer, logout } = useCustomerAuth();
  const [quickTrackId, setQuickTrackId] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTrackId.trim()) return;
    navigate(`/track?id=${encodeURIComponent(quickTrackId.trim().toUpperCase())}`);
    setQuickTrackId('');
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { label: lang === 'hi' ? 'होम' : 'Home', path: '/', icon: 'box' as const },
    { label: lang === 'hi' ? 'ट्रैक पार्सल' : 'Track Parcel', path: '/track', icon: 'search' as const },
    { label: lang === 'hi' ? 'पार्सल भेजें' : 'Send Parcel', path: '/create', icon: 'plus' as const },
    { label: lang === 'hi' ? 'सहायता केंद्र' : 'Help Center', path: '/help', icon: 'help' as const },
    { label: lang === 'hi' ? 'हमारे बारे में' : 'About Us', path: '/about', icon: 'compass' as const },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-[#111827] border-b border-slate-200 dark:border-slate-800 select-none shadow-xs transition-colors">
      {/* 1. Top Verified Announcement & Telemetry Bar */}
      <div className="bg-slate-900 text-slate-300 text-xs px-3 sm:px-4 py-1.5 border-b border-slate-800">
        <div className="w-full max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1600px] mx-auto flex items-center justify-between gap-3 min-w-0">
          {/* Announcement Text with clean truncation */}
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span className="truncate text-xs text-orange-400 font-medium tracking-tight">
              {lang === 'hi'
                ? 'VEXIVON LMS • 9 क्षेत्रीय हब सक्रिय (दिल्ली • जयपुर • सूरत • मुंबई • बेंगलुरु • कोलकाता • हैदराबाद • चेन्नई • अहमदाबाद)'
                : 'VEXIVON LMS • 9 Regional Corridors: Delhi • Jaipur • Surat • Mumbai • Bengaluru • Kolkata • Hyderabad • Chennai • Ahmedabad'}
            </span>
          </div>

          {/* Top Bar Utilities: Demo Tag & Language Toggle */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="text-slate-400 text-[11px] hidden xl:inline">
              {lang === 'hi' ? 'डेमोंस्ट्रेशन पोर्टल' : 'Enterprise Platform'}
            </span>

            <span className="text-slate-700 hidden xl:inline">|</span>

            {/* Language Switcher */}
            <div className="flex items-center bg-slate-800 border border-slate-700/80 rounded-md p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 rounded transition-colors font-medium ${
                  lang === 'en' ? 'bg-orange-500 text-white shadow-2xs font-semibold' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Switch to English"
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2 py-0.5 rounded transition-colors font-medium ${
                  lang === 'hi' ? 'bg-orange-500 text-white shadow-2xs font-semibold' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="हिंदी में बदलें"
              >
                हिंदी
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="w-full max-w-7xl xl:max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 xl:px-4 2xl:px-6">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0" title="VEXIVON Home">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-md shadow-orange-500/20 group-hover:bg-orange-600 transition-all shrink-0">
              <IndustrialIcon name="box" size={20} />
            </div>
            <div className="flex flex-col">
              <div className="font-heading font-bold text-lg sm:text-2xl tracking-tight text-slate-900 dark:text-white flex items-center gap-1 leading-none">
                VEXIVON
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block"></span>
              </div>
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase mt-0.5 hidden xl:block">
                {lang === 'hi' ? 'बुद्धिमान लॉजिस्टिक्स' : 'Intelligent Movement'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (>= lg / 1024px) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 2xl:gap-1.5 shrink-0" aria-label="Main Navigation">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-xs xl:text-sm font-medium px-2 xl:px-3 py-1.5 xl:py-2 rounded-lg transition-all duration-150 flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-slate-100 text-slate-900 font-semibold dark:bg-slate-800 dark:text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60'
                  }`}
                >
                  <IndustrialIcon
                    name={link.icon}
                    size={14}
                    className={isActive ? 'text-orange-500 shrink-0' : 'text-slate-400 dark:text-slate-500 shrink-0'}
                  />
                  <span className="whitespace-nowrap">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Actions (>= lg / 1024px) */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 2xl:gap-2.5 shrink-0">
            {/* Quick Track Input (>= 2xl / 1536px) */}
            <form onSubmit={handleQuickTrack} className="hidden 2xl:flex items-center shrink-0">
              <div className="relative">
                <input
                  type="text"
                  placeholder={lang === 'hi' ? 'पार्सल नंबर...' : 'Track parcel ID...'}
                  value={quickTrackId}
                  onChange={(e) => setQuickTrackId(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono px-2.5 py-1.5 w-28 2xl:w-32 border border-slate-200 dark:border-slate-700 rounded-l-lg uppercase placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 focus:bg-white dark:focus:bg-slate-800 h-8.5 xl:h-9 transition-all"
                />
                <span className="absolute right-2 top-2 text-slate-400 pointer-events-none">
                  <IndustrialIcon name="barcode" size={12} />
                </span>
              </div>
              <button
                type="submit"
                className="bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800 dark:hover:bg-slate-700 border border-l-0 border-slate-900 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium rounded-r-lg transition-colors h-8.5 xl:h-9 flex items-center gap-1 shrink-0 whitespace-nowrap"
                title="Search Parcel Number"
              >
                <IndustrialIcon name="search" size={12} />
                <span>{lang === 'hi' ? 'खोजें' : 'Track'}</span>
              </button>
            </form>

            <div className="hidden 2xl:block h-5 w-[1px] bg-slate-200 dark:bg-slate-700 shrink-0"></div>

            {/* Desktop Theme Selector */}
            <div className="shrink-0">
              <ThemeToggle variant="dropdown" />
            </div>

            {/* Customer Authentication State / Buttons */}
            {customer ? (
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 xl:gap-2 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 px-2 xl:px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-800 dark:text-slate-100 transition-all shadow-xs h-8.5 xl:h-9 whitespace-nowrap shrink-0"
                >
                  <div className="w-5 h-5 xl:w-6 xl:h-6 rounded-full bg-orange-500 text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                    {customer.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="max-w-[70px] xl:max-w-[100px] truncate">{customer.fullName}</span>
                  <IndustrialIcon name="compass" size={12} className="text-slate-400 shrink-0" />
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{customer.fullName}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{customer.email}</div>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      <IndustrialIcon name="gauge" size={13} className="text-orange-500" />
                      <span>Customer Dashboard</span>
                    </Link>
                    <Link
                      to="/account/shipments"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      <IndustrialIcon name="box" size={13} className="text-slate-400" />
                      <span>My Shipments</span>
                    </Link>
                    <Link
                      to="/account/book"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      <IndustrialIcon name="plus" size={13} className="text-slate-400" />
                      <span>Book Consignment</span>
                    </Link>
                    <Link
                      to="/account/addresses"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                    >
                      <IndustrialIcon name="pin" size={13} className="text-slate-400" />
                      <span>Saved Addresses</span>
                    </Link>
                    <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <IndustrialIcon name="shield" size={13} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white text-xs font-semibold px-2 xl:px-2.5 py-1.5 xl:py-2 rounded-lg transition-all h-8.5 xl:h-9 flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0"
                title="Customer Sign In & Self-Service"
              >
                <IndustrialIcon name="user" size={13} className="text-orange-500 shrink-0" />
                <span className="whitespace-nowrap">
                  {lang === 'hi' ? 'लॉगिन' : <><span className="hidden xl:inline">Customer </span>Login</>}
                </span>
              </Link>
            )}

            {/* Outlined Manager Login Link */}
            <Link
              to="/manager/login"
              className="border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white text-xs font-semibold px-2 xl:px-2.5 py-1.5 xl:py-2 rounded-lg transition-all h-8.5 xl:h-9 flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0"
              title="Access internal VEXIVON LMS console"
            >
              <IndustrialIcon name="shield" size={13} className="text-slate-500 dark:text-slate-400 shrink-0" />
              <span className="hidden xl:inline whitespace-nowrap">{lang === 'hi' ? 'मैनेजर' : 'Manager'}</span>
            </Link>

            {/* Book Now Primary Button */}
            <Link
              to={customer ? '/account/book' : '/create'}
              className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-2.5 xl:px-3 py-1.5 xl:py-2 rounded-lg shadow-sm shadow-orange-500/20 hover:shadow transition-all h-8.5 xl:h-9 flex items-center gap-1.5 shrink-0 whitespace-nowrap"
            >
              <IndustrialIcon name="plus" size={13} className="shrink-0" />
              <span className="whitespace-nowrap">
                {lang === 'hi' ? 'पार्सल बुक करें' : <><span className="hidden xl:inline">Book </span>Shipment</>}
              </span>
            </Link>
          </div>

          {/* Tablet & Mobile Controls (< lg / 1024px) */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Quick Track Direct Link */}
            <Link
              to="/track"
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
              aria-label="Track Parcel"
              title="Track Parcel"
            >
              <IndustrialIcon name="search" size={18} />
            </Link>

            {/* Theme Toggle */}
            <ThemeToggle variant="dropdown" />

            {/* Compact Primary CTA (visible on tablet >= 640px) */}
            <Link
              to={customer ? '/account/book' : '/create'}
              className="hidden sm:inline-flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <IndustrialIcon name="plus" size={13} />
              <span>{lang === 'hi' ? 'बुक करें' : 'Book'}</span>
            </Link>

            {/* Hamburger / Close Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors shrink-0"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
            >
              <AppIcon name={mobileMenuOpen ? 'x' : 'menu'} size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Mobile & Tablet Navigation Drawer (< lg / 1024px) */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#111827] border-t border-slate-200 dark:border-slate-800 px-4 py-5 space-y-4 shadow-xl animate-in slide-in-from-top-2 duration-150">
          {/* Mobile Quick Track Input */}
          <form onSubmit={handleQuickTrack} className="flex items-center w-full">
            <input
              type="text"
              placeholder={lang === 'hi' ? 'रसीद या पार्सल नंबर लिखें...' : 'Enter consignment tracking ID...'}
              value={quickTrackId}
              onChange={(e) => setQuickTrackId(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-mono px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-l-lg uppercase w-full focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
            />
            <button
              type="submit"
              className="bg-orange-500 text-white px-4 py-2.5 font-medium text-xs rounded-r-lg shrink-0 flex items-center gap-1.5 hover:bg-orange-600 transition-colors"
            >
              <IndustrialIcon name="search" size={14} />
              <span>{lang === 'hi' ? 'खोजें' : 'Track'}</span>
            </button>
          </form>

          {/* Theme Selector for Mobile */}
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {lang === 'hi' ? 'थीम स्वरूप' : 'Appearance Theme'}
            </span>
            <ThemeToggle variant="segmented" />
          </div>

          {/* Main Navigation Links List */}
          <div className="flex flex-col gap-1 pt-2 border-t border-slate-100 dark:border-slate-800">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-medium px-3.5 py-2.5 rounded-lg flex items-center gap-2.5 transition-colors ${
                    isActive
                      ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <IndustrialIcon name={link.icon} size={16} className={isActive ? 'text-orange-500' : 'text-slate-400'} />
                  <span>{link.label}</span>
                </Link>
              );
            })}

            {/* Account & Platform Actions */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col gap-2">
              {customer ? (
                <>
                  <Link
                    to="/account"
                    onClick={() => setMobileMenuOpen(false)}
                    className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-800/50 text-orange-900 dark:text-orange-300 text-sm font-semibold px-4 py-2.5 rounded-lg flex items-center justify-between"
                  >
                    <span>Customer Account: {customer.fullName}</span>
                    <IndustrialIcon name="arrow-right" size={14} />
                  </Link>
                  <Link
                    to="/account/book"
                    onClick={() => setMobileMenuOpen(false)}
                    className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2.5 rounded-lg text-center flex items-center justify-center gap-2 shadow-xs"
                  >
                    <IndustrialIcon name="plus" size={15} />
                    <span>{lang === 'hi' ? 'पार्सल बुक करें' : 'Book a Shipment'}</span>
                  </Link>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-lg text-center flex items-center justify-center gap-1.5"
                    >
                      <IndustrialIcon name="user" size={14} className="text-orange-500" />
                      <span>Customer Login</span>
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="border border-orange-200 dark:border-orange-800/60 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 text-xs font-semibold px-3 py-2.5 rounded-lg text-center"
                    >
                      Register Account
                    </Link>
                  </div>
                  <Link
                    to="/create"
                    onClick={() => setMobileMenuOpen(false)}
                    className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-2.5 rounded-lg text-center flex items-center justify-center gap-2 shadow-xs"
                  >
                    <IndustrialIcon name="plus" size={15} />
                    <span>{lang === 'hi' ? 'नया पार्सल बुक करें' : 'Book a Shipment'}</span>
                  </Link>
                </>
              )}

              <Link
                to="/manager/login"
                onClick={() => setMobileMenuOpen(false)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2.5 rounded-lg text-center flex items-center justify-center gap-2 shadow-xs"
              >
                <IndustrialIcon name="shield" size={15} className="text-orange-400" />
                <span>{lang === 'hi' ? 'मैनेजर व स्टाफ लॉगिन' : 'Manager & Staff Portal'}</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

