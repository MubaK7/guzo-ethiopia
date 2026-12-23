import React, { useState } from 'react';
import {
  Building2,
  Globe,
  Menu,
  ShieldCheck,
  Ticket,
  User,
  X,
  PhoneCall,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n';
import { BrandLogo, Button } from '../DesignSystem';

export const PortalTopSwitcher: React.FC = () => {
  const { portal, setPortal, lang, setLang, setPassengerPage } = useApp();

  return (
    <div className="no-print bg-[#003820] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto">
          <span className="text-emerald-200/80 font-medium hidden sm:inline mr-1">
            {lang === 'am' ? 'መድረክ ይምረጡ፡' : 'Platform Portal:'}
          </span>
          <button
            type="button"
            onClick={() => setPortal('passenger')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              portal === 'passenger'
                ? 'bg-[#F5C242] text-[#182822]'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            <span>{t(lang, 'portalPassenger')}</span>
          </button>
          <button
            type="button"
            onClick={() => setPortal('company')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              portal === 'company'
                ? 'bg-[#F5C242] text-[#182822]'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>{t(lang, 'portalCompany')}</span>
          </button>
          <button
            type="button"
            onClick={() => setPortal('admin')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              portal === 'admin'
                ? 'bg-[#F5C242] text-[#182822]'
                : 'text-emerald-100 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{t(lang, 'portalAdmin')}</span>
          </button>
        </div>

        <div className="flex items-center gap-3 ml-auto">
          <button
            type="button"
            onClick={() => {
              setPortal('passenger');
              setPassengerPage('company-register');
            }}
            className="hidden md:inline-flex text-emerald-100 hover:text-[#F5C242] font-medium transition-colors cursor-pointer"
          >
            {lang === 'am' ? 'ኩባንያ ይመዝግቡ' : 'Partner Onboarding'}
          </button>
          <div className="flex items-center bg-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                lang === 'en' ? 'bg-white text-[#004D2C]' : 'text-white/80 hover:text-white'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('am')}
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                lang === 'am' ? 'bg-white text-[#004D2C]' : 'text-white/80 hover:text-white'
              }`}
            >
              አማ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PassengerHeader: React.FC = () => {
  const {
    lang,
    setLang,
    passengerPage,
    setPassengerPage,
    currentUser,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home' as const, label: t(lang, 'navBookTickets') },
    { id: 'bookings' as const, label: t(lang, 'navMyBookings') },
    { id: 'companies' as const, label: t(lang, 'navBusCompanies') },
    { id: 'about' as const, label: t(lang, 'navAboutUs') },
    { id: 'support' as const, label: t(lang, 'navSupport') },
  ];

  const navigate = (page: typeof passengerPage) => {
    setPassengerPage(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E2E8E4] shadow-[0_1px_8px_rgba(0,77,44,0.04)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="cursor-pointer text-left"
        >
          <BrandLogo lang={lang} />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const active =
              passengerPage === item.id ||
              (item.id === 'home' &&
                ['search', 'seats', 'passengers', 'checkout'].includes(passengerPage));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#E8F3ED] text-[#004D2C]'
                    : 'text-[#182822] hover:bg-[#F5F7F6] hover:text-[#006B3C]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'am' : 'en')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D4DDD8] text-xs font-bold text-[#182822] hover:border-[#006B3C] cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[#006B3C]" />
            <span>{lang === 'en' ? 'English / አማርኛ' : 'አማርኛ / EN'}</span>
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
            <>
              <Button variant="outline" size="sm" onClick={() => navigate('auth')}>
                {t(lang, 'navLogin')}
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('auth')}>
                {t(lang, 'navRegister')}
              </Button>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 rounded-xl border border-[#D4DDD8] text-[#182822] cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E2E8E4] bg-white px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className="w-full text-left px-4 py-3 rounded-xl text-sm font-semibold text-[#182822] hover:bg-[#E8F3ED] hover:text-[#004D2C]"
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E2E8E4] flex flex-wrap gap-2">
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
              {currentUser ? t(lang, 'navAccount') : t(lang, 'navLogin')}
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};

export const PassengerFooter: React.FC = () => {
  const { lang, setLang, setPassengerPage, setPortal } = useApp();

  return (
    <footer className="no-print bg-[#003820] text-emerald-50 mt-16 border-t-4 border-[#F5C242]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <BrandLogo dark lang={lang} />
          <p className="mt-4 text-sm text-emerald-100/80 leading-relaxed">
            {lang === 'am'
              ? 'ጉዞ የኢትዮጵያን ዋና ዋና ከተሞች በዘመናዊ አውቶቡሶች፣ በተረጋገጠ መቀመጫ እና በዲጂታል ትኬት የሚያገናኝ መድረክ ነው።'
              : 'Ethiopia’s trusted intercity bus marketplace connecting passengers with licensed coach operators, real-time 50-seat selection, and instant e-tickets.'}
          </p>
          <div className="mt-4 flex items-center gap-2 text-xs text-[#F5C242] font-semibold">
            <PhoneCall className="h-4 w-4" />
            <span>24/7 Dispatch Desk: +251 11 558 9000</span>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#F5C242] mb-3">
            {lang === 'am' ? 'መድረክ' : 'Marketplace'}
          </h4>
          <ul className="space-y-2 text-sm text-emerald-100/85">
            <li>
              <button
                type="button"
                onClick={() => setPassengerPage('about')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'footerAbout')}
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
                onClick={() => setPassengerPage('company-register')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'registerCompanyBtn')}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setPortal('company')}
                className="hover:text-white cursor-pointer"
              >
                {t(lang, 'portalCompany')}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#F5C242] mb-3">
            {lang === 'am' ? 'ድጋፍ እና ፖሊሲዎች' : 'Support & Policies'}
          </h4>
          <ul className="space-y-2 text-sm text-emerald-100/85">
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
          <h4 className="text-sm font-bold uppercase tracking-wider text-[#F5C242] mb-3">
            {lang === 'am' ? 'ቋንቋ እና ማህበራዊ ሚዲያ' : 'Language & Connect'}
          </h4>
          <div className="flex items-center gap-2 mb-4">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#F5C242] text-[#182822]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('am')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                lang === 'am'
                  ? 'bg-[#F5C242] text-[#182822]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              አማርኛ
            </button>
          </div>
          <div className="flex items-center gap-2 text-xs text-emerald-100/80">
            <span className="px-2.5 py-1 rounded-lg bg-white/10">Telegram</span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10">Facebook</span>
            <span className="px-2.5 py-1 rounded-lg bg-white/10">LinkedIn</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-emerald-100/70 px-4">
        {t(lang, 'footerRights')}
      </div>
    </footer>
  );
};
