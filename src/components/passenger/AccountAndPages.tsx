import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileUp,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Ticket,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatEtb, getCityName } from '../../data/mockData';
import { t } from '../../i18n';
import {
  AlertBanner,
  Button,
  Card,
  CompanyLogoBadge,
  EmptyState,
  StatusBadge,
} from '../DesignSystem';

export const AuthPage: React.FC = () => {
  const { lang, setCurrentUser, setPassengerPage } = useApp();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('Kidist Tadesse');
  const [phone, setPhone] = useState('+251 911 842 190');
  const [email, setEmail] = useState('kidist.tadesse@ethionet.et');
  const [sentReset, setSentReset] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'forgot') {
      setSentReset(true);
      return;
    }
    setCurrentUser({
      id: 'usr-1',
      fullName: name || 'Passenger',
      phone,
      email,
      preferredLanguage: lang,
      joinedAt: '2026-12-23',
      totalTrips: 6,
    });
    setPassengerPage('account');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <Card>
        <div className="text-center mb-6">
          <h1 className="text-2xl font-extrabold text-[#182822]">
            {mode === 'login'
              ? t(lang, 'navLogin')
              : mode === 'register'
              ? t(lang, 'navRegister')
              : lang === 'am'
              ? 'የይለፍ ቃል ረሱ?'
              : 'Reset Password'}
          </h1>
          <p className="text-sm text-[#66736D] mt-1">
            {lang === 'am'
              ? 'የጉዞ መለያዎን ያስተዳድሩ እና ትኬቶችዎን በቀላሉ ያግኙ'
              : 'Access your bookings, saved travelers, and instant e-tickets.'}
          </p>
        </div>

        <div className="flex bg-[#F5F7F6] p-1 rounded-xl mb-5">
          {(['login', 'register'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setSentReset(false);
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-bold cursor-pointer ${
                mode === m
                  ? 'bg-white text-[#004D2C] shadow-xs'
                  : 'text-[#66736D]'
              }`}
            >
              {m === 'login' ? t(lang, 'navLogin') : t(lang, 'navRegister')}
            </button>
          ))}
        </div>

        {sentReset ? (
          <AlertBanner
            type="success"
            message="Password reset link sent to your phone / email."
          />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  {t(lang, 'fullName')}
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                {t(lang, 'phoneNumber')} / Email
              </label>
              <input
                required
                value={mode === 'forgot' ? email : phone}
                onChange={(e) =>
                  mode === 'forgot' ? setEmail(e.target.value) : setPhone(e.target.value)
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            {mode !== 'forgot' && (
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  defaultValue="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
                />
              </div>
            )}

            <Button type="submit" variant="primary" size="lg" className="w-full">
              {mode === 'login'
                ? t(lang, 'navLogin')
                : mode === 'register'
                ? 'Create Account'
                : 'Send Reset Link'}
            </Button>

            {mode === 'login' && (
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="w-full text-center text-xs font-bold text-[#006B3C] hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            )}
          </form>
        )}
      </Card>
    </div>
  );
};

export const MyBookingsPage: React.FC = () => {
  const {
    lang,
    bookings,
    companies,
    setActiveBookingId,
    setPassengerPage,
    requestCancellation,
  } = useApp();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const visible = bookings.filter((b) =>
    tab === 'upcoming'
      ? b.ticketStatus === 'Confirmed' || b.ticketStatus === 'Refund Requested'
      : b.ticketStatus === 'Boarded' || b.ticketStatus === 'Cancelled'
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182822]">
            {t(lang, 'navMyBookings')}
          </h1>
          <p className="text-sm text-[#66736D]">
            {lang === 'am'
              ? 'ትኬቶችዎን ያውርዱ፣ ዝርዝር ይመልከቱ ወይም የስረዛ ጥያቄ ያቅርቡ።'
              : 'View upcoming trips, download QR e-tickets, or request cancellations.'}
          </p>
        </div>

        <div className="flex bg-white p-1 rounded-xl border border-[#E2E8E4]">
          <button
            type="button"
            onClick={() => setTab('upcoming')}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'upcoming'
                ? 'bg-[#006B3C] text-white'
                : 'text-[#66736D] hover:text-[#182822]'
            }`}
          >
            Upcoming Trips
          </button>
          <button
            type="button"
            onClick={() => setTab('past')}
            className={`px-4 py-2 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'past'
                ? 'bg-[#006B3C] text-white'
                : 'text-[#66736D] hover:text-[#182822]'
            }`}
          >
            Past Trips
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No trips in this category"
          description="Ready for your next journey across Ethiopia? Search buses now."
          action={
            <Button onClick={() => setPassengerPage('home')}>
              {t(lang, 'searchBuses')}
            </Button>
          }
        />
      ) : (
        visible.map((bk) => {
          const comp = companies.find((c) => c.id === bk.companyId)!;
          return (
            <Card key={bk.id}>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <CompanyLogoBadge company={comp} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#182822]">
                        {getCityName(bk.originCityId, lang)} →{' '}
                        {getCityName(bk.destCityId, lang)}
                      </span>
                      <StatusBadge status={bk.ticketStatus} />
                      <StatusBadge status={bk.paymentStatus} tone="green" />
                    </div>
                    <p className="text-xs text-[#66736D] mt-1">
                      Ref: <strong className="text-[#182822]">{bk.reference}</strong> •{' '}
                      {comp.name} • {bk.travelDate} at {bk.departureTime}
                    </p>
                    <p className="text-xs font-semibold text-[#004D2C] mt-1">
                      Seats: {bk.seatNumbers.map((s) => `#${s}`).join(', ')} •{' '}
                      {formatEtb(bk.totalAmountEtb)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setActiveBookingId(bk.id);
                      setPassengerPage('ticket');
                    }}
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    {t(lang, 'downloadTicket')}
                  </Button>
                  {bk.ticketStatus === 'Confirmed' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmCancelId(bk.id)}
                    >
                      Cancel & Refund
                    </Button>
                  )}
                </div>
              </div>

              {confirmCancelId === bk.id && (
                <div className="mt-4 pt-4 border-t border-[#EDF1EE] flex flex-wrap items-center justify-between gap-3 bg-[#FDECEC]/60 p-3 rounded-xl">
                  <p className="text-xs font-bold text-[#9B1C1C]">
                    Confirm cancellation and refund request for booking {bk.reference}?
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => {
                        requestCancellation(bk.id);
                        setConfirmCancelId(null);
                      }}
                    >
                      Confirm Cancel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setConfirmCancelId(null)}
                    >
                      Keep Ticket
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          );
        })
      )}
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const { lang, currentUser, setCurrentUser, bookings, setPassengerPage } = useApp();
  if (!currentUser) {
    return <AuthPage />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <Card className="bg-gradient-to-r from-[#004D2C] to-[#006B3C] text-white border-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-[#F5C242] text-[#182822] flex items-center justify-center font-extrabold text-xl">
              {currentUser.fullName.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">{currentUser.fullName}</h1>
              <p className="text-xs text-emerald-100">
                {currentUser.phone} • {currentUser.email}
              </p>
            </div>
          </div>
          <Button
            variant="gold"
            size="sm"
            onClick={() => {
              setCurrentUser(null);
              setPassengerPage('home');
            }}
          >
            Sign Out
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-bold uppercase text-[#66736D]">Total Bookings</p>
          <p className="text-3xl font-extrabold text-[#004D2C] mt-1">{bookings.length}</p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase text-[#66736D]">Upcoming Trips</p>
          <p className="text-3xl font-extrabold text-[#004D2C] mt-1">
            {bookings.filter((b) => b.ticketStatus === 'Confirmed').length}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase text-[#66736D]">Member Since</p>
          <p className="text-xl font-extrabold text-[#182822] mt-2">
            {currentUser.joinedAt}
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setPassengerPage('bookings')}>
          View My Bookings
        </Button>
        <Button variant="outline" onClick={() => setPassengerPage('home')}>
          Book New Trip
        </Button>
      </div>
    </div>
  );
};

export const CompanyRegisterPage: React.FC = () => {
  const { lang, registerCompany, setActiveCompanyId, setPassengerPage } = useApp();
  const [companyName, setCompanyName] = useState('');
  const [companyNameAm, setCompanyNameAm] = useState('');
  const [regNumber, setRegNumber] = useState('ET-MOT-2026-');
  const [tinNumber, setTinNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('+251 911 ');
  const [email, setEmail] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const created = registerCompany({
      name: companyName,
      nameAm: companyNameAm || companyName,
      code: companyName.slice(0, 3).toUpperCase(),
      taglineEn: 'Verified Intercity Bus Partner',
      taglineAm: 'የተረጋገጠ የከተማ አቋራጭ አውቶቡስ አጋር',
      accentColor: '#006B3C',
      secondaryColor: '#F5C242',
      registrationNumber: regNumber,
      tinNumber,
      contactPerson,
      phone,
      email,
      officeAddress,
      routesCovered: ['Addis Ababa'],
      documents: [
        { name: 'Business Registration Certificate.pdf', verified: false, uploadedAt: '2026-12-23' },
        { name: 'Ministry of Transport Operator Permit.pdf', verified: false, uploadedAt: '2026-12-23' },
      ],
    });
    setActiveCompanyId(created.id);
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4ED] text-[#004D2C] text-xs font-bold mb-2">
          <Building2 className="h-3.5 w-3.5" />
          Bus Company Onboarding
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182822]">
          {t(lang, 'registerCompanyBtn')}
        </h1>
        <p className="text-sm text-[#66736D] mt-1">
          Submit your operator credentials. Only admin-approved companies can publish departures.
        </p>
      </div>

      {/* Approval Status Lifecycle */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
        {(['Pending', 'Approved', 'Rejected', 'Suspended'] as const).map((st) => (
          <div
            key={st}
            className="bg-white border border-[#E2E8E4] rounded-xl p-3 text-center"
          >
            <StatusBadge status={st} />
            <p className="text-[11px] text-[#66736D] mt-1.5">
              {st === 'Pending'
                ? 'Under review'
                : st === 'Approved'
                ? 'Can publish'
                : st === 'Rejected'
                ? 'Needs fixes'
                : 'Paused'}
            </p>
          </div>
        ))}
      </div>

      {submitted ? (
        <Card className="text-center py-10">
          <CheckCircle2 className="h-12 w-12 text-[#006B3C] mx-auto mb-3" />
          <h2 className="text-xl font-extrabold text-[#182822]">
            Application Submitted — Status: Pending
          </h2>
          <p className="text-sm text-[#66736D] max-w-md mx-auto mt-2">
            Our platform administration team will review your business documents and notify you once your operator account is approved.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Button onClick={() => setPassengerPage('home')}>Back to Homepage</Button>
            <Button variant="outline" onClick={() => setSubmitted(false)}>
              Register Another
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Company Name (English) *
              </label>
              <input
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Selam Nile Coaches"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Company Name (Amharic)
              </label>
              <input
                value={companyNameAm}
                onChange={(e) => setCompanyNameAm(e.target.value)}
                placeholder="ለምሳሌ ሰላም ዓባይ ባስ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Business Registration No. *
              </label>
              <input
                required
                value={regNumber}
                onChange={(e) => setRegNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                TIN Number *
              </label>
              <input
                required
                value={tinNumber}
                onChange={(e) => setTinNumber(e.target.value)}
                placeholder="00XXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Contact Person *
              </label>
              <input
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Phone Number *
              </label>
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#66736D] mb-1">
                Office Address *
              </label>
              <input
                required
                value={officeAddress}
                onChange={(e) => setOfficeAddress(e.target.value)}
                placeholder="Bole, Addis Ababa"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="border-2 border-dashed border-[#B7DFCA] bg-[#F4FAF6] rounded-2xl p-5 text-center">
                <FileUp className="h-7 w-7 text-[#006B3C] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#182822]">
                  Upload Company Logo & Required Business Documents
                </p>
                <p className="text-xs text-[#66736D] mt-0.5">
                  Operator license, commercial registration, TIN certificate, fleet insurance (PDF/PNG)
                </p>
              </div>
            </div>

            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" variant="primary" size="lg">
                Submit for Approval
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};

export const InfoDirectoryPage: React.FC<{
  kind: 'companies' | 'about' | 'support';
}> = ({ kind }) => {
  const { lang, companies, setPassengerPage, setSearchQuery } = useApp();

  if (kind === 'companies') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-[#182822]">
              {t(lang, 'navBusCompanies')}
            </h1>
            <p className="text-sm text-[#66736D]">
              Licensed intercity coach operators approved on Guzo.
            </p>
          </div>
          <Button onClick={() => setPassengerPage('company-register')}>
            {t(lang, 'registerCompanyBtn')}
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies
            .filter((c) => c.status === 'Approved')
            .map((comp) => (
              <Card key={comp.id} className="space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <CompanyLogoBadge company={comp} size="md" />
                    <div>
                      <h3 className="font-extrabold text-[#182822]">
                        {lang === 'am' ? comp.nameAm : comp.name}
                      </h3>
                      <p className="text-xs text-[#66736D]">{comp.officeAddress}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF7E0] text-[#8A6100] text-xs font-bold">
                    <Star className="h-3.5 w-3.5 fill-[#F5C242] text-[#F5C242]" />
                    {comp.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-[#4E5C55]">
                  {lang === 'am' ? comp.taglineAm : comp.taglineEn}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {comp.routesCovered.map((r) => (
                    <span
                      key={r}
                      className="px-2.5 py-1 rounded-lg bg-[#F5F7F6] text-xs font-semibold"
                    >
                      {r}
                    </span>
                  ))}
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => {
                    setSearchQuery((p) => ({
                      ...p,
                      originCityId: 'addis-ababa',
                      destCityId: 'bahir-dar',
                    }));
                    setPassengerPage('search');
                  }}
                >
                  {t(lang, 'viewDepartures')}
                </Button>
              </Card>
            ))}
        </div>
      </div>
    );
  }

  if (kind === 'about') {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Card className="p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#006B3C]">
            ABOUT GUZO | ስለ ጉዞ
          </p>
          <h1 className="text-3xl font-extrabold text-[#182822] mt-2">
            Airline-Grade Intercity Bus Travel Across Ethiopia
          </h1>
          <p className="mt-4 text-sm text-[#4E5C55] leading-relaxed">
            Guzo connects Ethiopian travelers with trusted intercity coach companies on one unified, bilingual platform. Passengers enjoy transparent ETB pricing, exact 50-seat selection including the 5-seat rear bench, secure payments via Telebirr and Ethiopian banks, and instant QR electronic tickets.
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#F5F7F6] p-4">
              <ShieldCheck className="h-6 w-6 text-[#006B3C] mb-2" />
              <p className="font-bold text-sm">Verified Operators</p>
              <p className="text-xs text-[#66736D] mt-1">
                Every coach company is licensed and vetted before publishing schedules.
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F7F6] p-4">
              <MapPin className="h-6 w-6 text-[#006B3C] mb-2" />
              <p className="font-bold text-sm">Zero Double-Booking</p>
              <p className="text-xs text-[#66736D] mt-1">
                Online and station ticket sales share the same live 50-seat inventory.
              </p>
            </div>
            <div className="rounded-xl bg-[#F5F7F6] p-4">
              <User className="h-6 w-6 text-[#006B3C] mb-2" />
              <p className="font-bold text-sm">English & Amharic</p>
              <p className="text-xs text-[#66736D] mt-1">
                Full bilingual interface built for accessibility across Ethiopia.
              </p>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <Card className="p-8">
        <HelpCircle className="h-8 w-8 text-[#006B3C] mb-3" />
        <h1 className="text-3xl font-extrabold text-[#182822]">
          {t(lang, 'navSupport')}
        </h1>
        <p className="text-sm text-[#66736D] mt-1">
          Our Addis Ababa dispatch support desk operates 24/7 for rescheduling, Telebirr payment checks, and refund requests.
        </p>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F5F7F6] flex items-center gap-3">
            <Phone className="h-5 w-5 text-[#006B3C]" />
            <div>
              <p className="text-xs font-bold text-[#66736D]">Hotline</p>
              <p className="font-extrabold text-sm">+251 11 558 9000</p>
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#F5F7F6] flex items-center gap-3">
            <Mail className="h-5 w-5 text-[#006B3C]" />
            <div>
              <p className="text-xs font-bold text-[#66736D]">Email Support</p>
              <p className="font-extrabold text-sm">support@guzo.et</p>
            </div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-[#EDF1EE] space-y-3 text-sm text-[#4E5C55]">
          <p>
            <strong>Refund Policy:</strong> Cancellations made 12+ hours before departure qualify for full fare refund minus payment gateway processing fee.
          </p>
          <p>
            <strong>Terms & Privacy:</strong> Passenger information is strictly used for manifest verification and electronic ticket issuance.
          </p>
        </div>
      </Card>
    </div>
  );
};
