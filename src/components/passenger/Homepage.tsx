import React from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Users,
} from 'lucide-react';
import { CITIES } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n';
import { Button, Card, CompanyLogoBadge } from '../DesignSystem';

const QUICK_ROUTES = [
  { origin: 'addis-ababa', dest: 'bahir-dar' },
  { origin: 'addis-ababa', dest: 'hawassa' },
  { origin: 'addis-ababa', dest: 'gondar' },
  { origin: 'addis-ababa', dest: 'jimma' },
  { origin: 'addis-ababa', dest: 'dire-dawa' },
  { origin: 'addis-ababa', dest: 'mekelle' },
  { origin: 'bahir-dar', dest: 'addis-ababa' },
  { origin: 'hawassa', dest: 'addis-ababa' },
];

export const Homepage: React.FC = () => {
  const {
    lang,
    searchQuery,
    setSearchQuery,
    setPassengerPage,
    companies,
  } = useApp();

  const approvedCompanies = companies.filter((c) => c.status === 'Approved');
  const destinationCities = CITIES.filter((c) => c.id !== 'addis-ababa');

  const handleSwap = () => {
    setSearchQuery((prev) => ({
      ...prev,
      originCityId: prev.destCityId,
      destCityId: prev.originCityId,
    }));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPassengerPage('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectQuickRoute = (origin: string, dest: string) => {
    setSearchQuery((prev) => ({ ...prev, originCityId: origin, destCityId: dest }));
    setPassengerPage('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div>
      {/* Cinematic Hero */}
      <section className="relative overflow-hidden bg-[#003820]">
        <div className="absolute inset-0">
          <img
            src="/images/hero-bus.jpg"
            alt="Modern Ethiopian intercity coach traveling through the Ethiopian Highlands"
            className="h-full w-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#002917]/95 via-[#004D2C]/80 to-[#004D2C]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#002917]/90 via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-20 sm:pt-16 sm:pb-24">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#F5C242]/40 text-[#F5C242] text-xs font-bold tracking-wide mb-5">
              <Sparkles className="h-3.5 w-3.5" />
              {t(lang, 'heroBadge')}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
              {t(lang, 'heroTitle')}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-emerald-50/90 max-w-2xl leading-relaxed">
              {t(lang, 'heroSubtitle')}
            </p>
          </div>

          {/* Airline-style Prominent Search Panel */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 sm:mt-10 bg-white rounded-2xl shadow-2xl border border-white/20 p-4 sm:p-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* Departure City */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#66736D] mb-1.5">
                  {t(lang, 'departureCity')}
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-[#006B3C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={searchQuery.originCityId}
                    onChange={(e) =>
                      setSearchQuery((prev) => ({
                        ...prev,
                        originCityId: e.target.value,
                      }))
                    }
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-semibold text-[#182822] focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'am' ? c.nameAm : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Swap Button */}
              <div className="md:col-span-1 flex justify-center pb-1">
                <button
                  type="button"
                  onClick={handleSwap}
                  title={t(lang, 'swapLocations')}
                  aria-label={t(lang, 'swapLocations')}
                  className="h-10 w-10 rounded-full border border-[#D4DDD8] bg-[#E8F3ED] text-[#006B3C] hover:bg-[#006B3C] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              {/* Destination City */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#66736D] mb-1.5">
                  {t(lang, 'destinationCity')}
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-[#D62828] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={searchQuery.destCityId}
                    onChange={(e) =>
                      setSearchQuery((prev) => ({
                        ...prev,
                        destCityId: e.target.value,
                      }))
                    }
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-semibold text-[#182822] focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                  >
                    {CITIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'am' ? c.nameAm : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Travel Date */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#66736D] mb-1.5">
                  {t(lang, 'travelDate')}
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-[#006B3C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={searchQuery.date}
                    onChange={(e) =>
                      setSearchQuery((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full pl-9 pr-2 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-semibold text-[#182822] focus:outline-none focus:border-[#006B3C]"
                  />
                </div>
              </div>

              {/* Passengers */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#66736D] mb-1.5">
                  {t(lang, 'passengers')}
                </label>
                <div className="relative">
                  <Users className="h-4 w-4 text-[#006B3C] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={searchQuery.passengers}
                    onChange={(e) =>
                      setSearchQuery((prev) => ({
                        ...prev,
                        passengers: Number(e.target.value),
                      }))
                    }
                    className="w-full pl-8 pr-2 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-semibold text-[#182822] focus:outline-none focus:border-[#006B3C]"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Search CTA */}
              <div className="md:col-span-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full py-3"
                >
                  <Search className="h-4 w-4" />
                  <span>{t(lang, 'searchBuses')}</span>
                </Button>
              </div>
            </div>

            {/* Quick Example Route Chips */}
            <div className="mt-4 pt-4 border-t border-[#EDF1EE] flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#66736D] mr-1">
                {lang === 'am' ? 'ታዋቂ መስመሮች፡' : 'Popular Routes:'}
              </span>
              {QUICK_ROUTES.map((qr) => {
                const o = CITIES.find((c) => c.id === qr.origin)!;
                const d = CITIES.find((c) => c.id === qr.dest)!;
                return (
                  <button
                    key={`${qr.origin}-${qr.dest}`}
                    type="button"
                    onClick={() => selectQuickRoute(qr.origin, qr.dest)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F5F7F6] hover:bg-[#E8F3ED] text-xs font-semibold text-[#182822] hover:text-[#004D2C] border border-[#E2E8E4] transition-colors cursor-pointer"
                  >
                    <span>{lang === 'am' ? o.nameAm : o.nameEn}</span>
                    <ArrowRight className="h-3 w-3 text-[#006B3C]" />
                    <span>{lang === 'am' ? d.nameAm : d.nameEn}</span>
                  </button>
                );
              })}
            </div>
          </form>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#006B3C]">
              {lang === 'am' ? 'መዳረሻዎች' : 'EXPLORE ETHIOPIA'}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#182822] tracking-tight">
              {t(lang, 'popularDestinations')}
            </h2>
            <p className="mt-1.5 text-sm text-[#66736D] max-w-xl">
              {t(lang, 'popularDestinationsSub')}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinationCities.map((city) => (
            <div
              key={city.id}
              className="group bg-white rounded-2xl border border-[#E2E8E4] overflow-hidden shadow-[0_2px_12px_rgba(0,77,44,0.04)] hover:shadow-xl hover:border-[#006B3C]/40 transition-all duration-200 flex flex-col"
            >
              <div className="relative h-52 overflow-hidden bg-[#004D2C]">
                <img
                  src={city.image}
                  alt={city.nameEn}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[11px] font-bold text-[#004D2C]">
                  {city.popularRoutesCount} {t(lang, 'availableRoutesLabel')}
                </div>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-[11px] font-semibold text-[#F5C242] uppercase tracking-wider">
                    {lang === 'am' ? city.regionAm : city.regionEn}
                  </p>
                  <h3 className="text-xl font-extrabold">
                    {lang === 'am' ? city.nameAm : city.nameEn}
                  </h3>
                </div>
              </div>
              <div className="p-4 flex items-center justify-between gap-3 mt-auto">
                <div>
                  <p className="text-xs font-medium text-[#66736D]">
                    {lang === 'am' ? city.taglineAm : city.taglineEn}
                  </p>
                  <p className="text-xs font-bold text-[#004D2C] mt-0.5">
                    {lang === 'am'
                      ? `አዲስ አበባ ↔ ${city.nameAm}`
                      : `Addis Ababa ↔ ${city.nameEn}`}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => selectQuickRoute('addis-ababa', city.id)}
                >
                  {t(lang, 'exploreBook')}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Bus Companies */}
      <section className="bg-white border-y border-[#E2E8E4] py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#006B3C]">
                {lang === 'am' ? 'ታማኝ አጋሮች' : 'VERIFIED OPERATORS'}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#182822]">
                {t(lang, 'featuredCompanies')}
              </h2>
              <p className="mt-1.5 text-sm text-[#66736D] max-w-2xl">
                {t(lang, 'featuredCompaniesSub')}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setPassengerPage('companies')}
            >
              {lang === 'am' ? 'ሁሉንም ኩባንያዎች ይመልከቱ' : 'View All Operators'}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {approvedCompanies.map((comp) => (
              <Card key={comp.id} className="flex flex-col justify-between hover:border-[#006B3C]/40 transition-colors">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CompanyLogoBadge company={comp} size="md" />
                      <div>
                        <h3 className="font-extrabold text-[#182822] text-base">
                          {lang === 'am' ? comp.nameAm : comp.name}
                        </h3>
                        <p className="text-xs text-[#66736D]">
                          {lang === 'am' ? comp.taglineAm : comp.taglineEn}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FEF7E0] text-[#8A6100] text-xs font-bold">
                      <Star className="h-3.5 w-3.5 fill-[#F5C242] text-[#F5C242]" />
                      {comp.rating.toFixed(1)}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {comp.routesCovered.map((r) => (
                      <span
                        key={r}
                        className="px-2.5 py-1 rounded-lg bg-[#F5F7F6] text-xs font-semibold text-[#182822]"
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#EDF1EE] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006B3C]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {lang === 'am' ? 'የተረጋገጠ ኦፕሬተር' : 'Licensed Operator'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery((prev) => ({
                        ...prev,
                        originCityId: 'addis-ababa',
                        destCityId: 'bahir-dar',
                      }));
                      setPassengerPage('search');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#006B3C] hover:text-[#004D2C] cursor-pointer"
                  >
                    <span>{t(lang, 'viewDepartures')}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#006B3C]">
            {lang === 'am' ? 'ቀላል የጉዞ ሂደት' : 'SIMPLE BOOKING EXPERIENCE'}
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#182822]">
            {t(lang, 'howItWorks')}
          </h2>
          <p className="mt-2 text-sm text-[#66736D]">{t(lang, 'howItWorksSub')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              num: '01',
              title: t(lang, 'step1Title'),
              desc: t(lang, 'step1Desc'),
              icon: <Search className="h-6 w-6 text-[#006B3C]" />,
            },
            {
              num: '02',
              title: t(lang, 'step2Title'),
              desc: t(lang, 'step2Desc'),
              icon: <ShieldCheck className="h-6 w-6 text-[#006B3C]" />,
            },
            {
              num: '03',
              title: t(lang, 'step3Title'),
              desc: t(lang, 'step3Desc'),
              icon: <CreditCard className="h-6 w-6 text-[#006B3C]" />,
            },
            {
              num: '04',
              title: t(lang, 'step4Title'),
              desc: t(lang, 'step4Desc'),
              icon: <Ticket className="h-6 w-6 text-[#006B3C]" />,
            },
          ].map((step) => (
            <Card key={step.num} className="relative overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <div className="h-12 w-12 rounded-2xl bg-[#E8F3ED] flex items-center justify-center">
                  {step.icon}
                </div>
                <span className="text-3xl font-black text-[#E8F3ED]">{step.num}</span>
              </div>
              <h3 className="text-base font-extrabold text-[#182822]">{step.title}</h3>
              <p className="mt-1.5 text-sm text-[#66736D] leading-relaxed">{step.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Operator Partner Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-4">
        <div className="rounded-3xl bg-gradient-to-r from-[#004D2C] via-[#006B3C] to-[#0B4F35] p-8 sm:p-10 text-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-lg">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-[#F5C242] text-[#182822] text-xs font-extrabold mb-3">
              {lang === 'am' ? 'ለአውቶቡስ ኩባንያዎች' : 'FOR BUS OPERATORS'}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">{t(lang, 'partnerCtaTitle')}</h2>
            <p className="mt-2 text-sm sm:text-base text-emerald-50/90">
              {t(lang, 'partnerCtaSub')}
            </p>
          </div>
          <Button
            variant="gold"
            size="lg"
            onClick={() => {
              setPassengerPage('company-register');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0"
          >
            <span>{t(lang, 'registerCompanyBtn')}</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>
    </div>
  );
};
