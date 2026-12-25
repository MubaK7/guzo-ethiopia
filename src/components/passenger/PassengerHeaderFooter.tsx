import React, { useState } from 'react';
import {
  ChevronDown,
  Globe,
  Menu,
  PhoneCall,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n';
import { BrandLogo, Button } from '../DesignSystem';

export const PassengerHeader: React.FC = () => {
  const { lang, setLang, passengerPage, setPassengerPage, currentUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [travelMenuOpen, setTravelMenuOpen] = useState(false);

  const navigate = (page: typeof passengerPage) => {
    setPassengerPage(page);
    setMobileOpen(false);
    setTravelMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    setMobileOpen(false);
    setTravelMenuOpen(false);
    if (passengerPage !== 'home') {
      setPassengerPage('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 280);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const primaryLinks = [
    { id: 'home', label: lang === 'am' ? 'መነሻ' : 'Home', action: () => navigate('home') },
    {
      id: 'book',
      label: lang === 'am' ? 'አውቶቡስ ይያዙ' : 'Book a Bus',
      action: () => scrollToSection('booking-panel'),
    },
    {
      id: 'destinations',
      label: lang === 'am' ? 'መዳረሻዎች' : 'Destinations',
      action: () => scrollToSection('destinations-section'),
    },
    {
      id: 'companies',
      label: lang === 'am' ? 'ኩባንያዎች' : 'Bus Companies',
      action: () => navigate('companies'),
    },
    {
      id: 'bookings',
      label: lang === 'am' ? 'ቦታ ማስያዣ ያስተዳድሩ' : 'Manage Booking',
      action: () => navigate('bookings'),
    },
  ];

  return (
    <header className="no-print sticky top-0 z-40">
      {/* Slim airline-style utility strip */}
      <div className="bg-[#00311C] text-emerald-100/90 text-[11px] hidden sm:block border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-8 flex items-center justify-between">
          <p className="font-medium tracking-wide">
            {lang === 'am'
              ? 'ኢትዮጵያን በአንድ ጉዞ እናገናኛለን — የተረጋገጡ አውቶቡስ ኩባንያዎች'
              : 'Connecting Ethiopia, One Journey at a Time — Licensed Intercity Coach Network'}
          </p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-[#F5C242] font-semibold">
              <PhoneCall className="h-3 w-3" />
              +251 11 558 9000
            </span>
            <button
              type="button"
              onClick={() => navigate('support')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              {lang === 'am' ? 'ያግኙን' : 'Contact'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <div className="glass-light border-b border-[#E0E6E2] shadow-[0_2px_16px_rgba(0,49,28,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="cursor-pointer text-left shrink-0"
          >
            <BrandLogo lang={lang} />
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5">
            {primaryLinks.map((item) => {
              const active =
                (item.id === 'home' && passengerPage === 'home') ||
                (item.id === 'companies' && passengerPage === 'companies') ||
                (item.id === 'bookings' && passengerPage === 'bookings');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.action}
                  className={`px-3 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#004D2C] bg-[#E8F3ED]'
                      : 'text-[#14211C] hover:text-[#006B3C] hover:bg-[#F4F6F5]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            {/* Corporate Dropdown: About & Contact */}
            <div
              className="relative"
              onMouseEnter={() => setTravelMenuOpen(true)}
              onMouseLeave={() => setTravelMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setTravelMenuOpen(!travelMenuOpen)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[13px] font-semibold text-[#14211C] hover:text-[#006B3C] hover:bg-[#F4F6F5] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{lang === 'am' ? 'ስለ ጉዞ' : 'About GUZO'}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
              {travelMenuOpen && (
                <div className="absolute right-0 top-full pt-1.5 w-52">
                  <div className="bg-white rounded-2xl border border-[#E0E6E2] shadow-xl p-1.5 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => navigate('about')}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#14211C] hover:bg-[#E8F3ED] hover:text-[#004D2C] cursor-pointer"
                    >
                      {lang === 'am' ? 'ስለ እኛ' : 'About Our Network'}
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('faq-section')}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#14211C] hover:bg-[#E8F3ED] hover:text-[#004D2C] cursor-pointer"
                    >
                      {lang === 'am' ? 'ተደጋጋሚ ጥያቄዎች' : 'Frequently Asked Questions'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('support')}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#14211C] hover:bg-[#E8F3ED] hover:text-[#004D2C] cursor-pointer"
                    >
                      {lang === 'am' ? 'ያግኙን እና ድጋፍ' : 'Contact & 24/7 Support'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D4DDD8] bg-white text-xs font-bold text-[#14211C] hover:border-[#006B3C] transition-colors cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5 text-[#006B3C]" />
              <span>{lang === 'en' ? 'EN / አማ' : 'አማ / EN'}</span>
            </button>

            {currentUser ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('account')}
                className="py-2 px-3.5"
              >
                <User className="h-4 w-4 text-[#006B3C]" />
                <span>{currentUser.fullName.split(' ')[0]}</span>
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('auth')}
                className="py-2 px-4"
              >
                <User className="h-3.5 w-3.5" />
                <span>{lang === 'am' ? 'ይግቡ / ይመዝገቡ' : 'Sign In / Join'}</span>
              </Button>
            )}
          </div>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-xl border border-[#D4DDD8] text-[#14211C] cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E0E6E2] bg-white px-4 py-4 space-y-1.5">
            {primaryLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-[#14211C] hover:bg-[#E8F3ED] hover:text-[#004D2C]"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('about')}
              className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-[#14211C] hover:bg-[#E8F3ED]"
            >
              {lang === 'am' ? 'ስለ ጉዞ' : 'About GUZO'}
            </button>
            <button
              type="button"
              onClick={() => navigate('support')}
              className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-[#14211C] hover:bg-[#E8F3ED]"
            >
              {lang === 'am' ? 'ያግኙን' : 'Contact & Support'}
            </button>
            <div className="pt-3 mt-2 border-t border-[#E0E6E2] flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
                className="flex-1"
              >
                <Globe className="h-4 w-4" />
                {lang === 'en' ? 'አማርኛ' : 'English'}
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(currentUser ? 'account' : 'auth')}
                className="flex-1"
              >
                <User className="h-4 w-4" />
                {currentUser ? t(lang, 'navAccount') : 'Sign In'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export const PassengerFooter: React.FC = () => {
  const { lang, setLang, setPassengerPage } = useApp();

  return (
    <footer className="no-print bg-[#00311C] text-emerald-50 mt-20 border-t-4 border-[#F5C242]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <BrandLogo dark lang={lang} />
          <p className="mt-4 text-sm text-emerald-100/80 leading-relaxed">
            {lang === 'am'
              ? 'ኢትዮጵያን በአንድ ጉዞ እናገናኛለን። ታማኝ የከተማ አቋራጭ አውቶቡስ ኩባንያዎችን በአንድ መድረክ ያወዳድሩ እና ትኬትዎን በፍጥነት ይቁረጡ።'
              : 'Connecting Ethiopia, One Journey at a Time. Compare licensed intercity coach operators, choose your seat on a live 50-seat layout, and board with confidence.'}
          </p>
          <div className="mt-5 flex items-center gap-2 text-xs text-[#F5C242] font-semibold">
            <ShieldCheck className="h-4 w-4" />
            <span>Licensed Ethiopian Mobility Platform</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#F5C242] mb-4">
            {lang === 'am' ? 'ጉዞ እና መዳረሻዎች' : 'Travel & Network'}
          </h4>
          <ul className="space-y-2.5 text-sm text-emerald-100/85">
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('home')}
                className="hover:text-white cursor-pointer"
              >
                {lang === 'am' ? 'አውቶቡስ ይያዙ' : 'Book a Bus'}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('bookings')}
                className="hover:text-white cursor-pointer"
              >
                {lang === 'am' ? 'ቦታ ማስያዣ ያስተዳድሩ' : 'Manage Booking'}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('companies')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'navBusCompanies')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('about')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'footerAbout')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#F5C242] mb-4">
            {lang === 'am' ? 'ድጋፍ እና ፖሊሲዎች' : 'Support & Policies'}
          </h4>
          <ul className="space-y-2.5 text-sm text-emerald-100/85">
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('support')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'footerContact')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('support')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'footerTerms')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('support')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'footerPrivacy')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('support')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'footerRefund')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#F5C242] mb-4">
            {lang === 'am' ? 'ቋንቋ እና ድጋፍ' : 'Language & Care'}
          </h4>
          <div className="flex items-center gap-2 mb-5">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                lang === 'en'
                  ? 'bg-[#F5C242] text-[#14211C]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('am')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                lang === 'am'
                  ? 'bg-[#F5C242] text-[#14211C]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              አማርኛ
            </button>
          </div>
          <p className="text-xs text-emerald-100/80 mb-1">24/7 Passenger Support Desk</p>
          <p className="text-sm font-bold text-white">+251 11 558 9000</p>
          <p className="text-xs text-emerald-100/75 mt-1">support@guzo.et</p>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-emerald-100/70 px-4">
        {t(lang, 'footerRights')}
      </div>
    </footer>
  );
};
