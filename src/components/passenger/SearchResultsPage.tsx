import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Bus,
  Calendar,
  Clock,
  Filter,
  Loader2,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  Users,
  Wifi,
  Wind,
  Zap,
  Coffee,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CITIES, formatEtb, getCityName } from '../../data/mockData';
import { t } from '../../i18n';
import { BusCategory } from '../../types';
import {
  AlertBanner,
  BookingStepper,
  Button,
  Card,
  CompanyLogoBadge,
  EmptyState,
  StatusBadge,
} from '../DesignSystem';

export const SearchResultsPage: React.FC = () => {
  const {
    lang,
    searchQuery,
    setSearchQuery,
    departures,
    companies,
    setSelectedDepartureId,
    setSelectedSeats,
    setPassengerPage,
  } = useApp();

  const [editingSearch, setEditingSearch] = useState(false);
  const [loading, setLoading] = useState(true);
  const [simulatedError, setSimulatedError] = useState(false);

  // Filters
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<'all' | BusCategory>('all');
  const [timeWindow, setTimeWindow] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');
  const [minSeats, setMinSeats] = useState<number>(searchQuery.passengers || 1);
  const [sortBy, setSortBy] = useState<'price' | 'time' | 'duration'>('price');

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 380);
    return () => clearTimeout(timer);
  }, [searchQuery.originCityId, searchQuery.destCityId, searchQuery.date]);

  const approvedCompanyIds = useMemo(
    () => new Set(companies.filter((c) => c.status === 'Approved').map((c) => c.id)),
    [companies]
  );

  const filteredDepartures = useMemo(() => {
    return departures
      .filter((d) => d.published && approvedCompanyIds.has(d.companyId))
      .filter(
        (d) =>
          d.originCityId === searchQuery.originCityId &&
          d.destCityId === searchQuery.destCityId
      )
      .filter((d) => {
        const avail = d.seats.filter((s) => s.status === 'available').length;
        if (d.priceEtb > maxPrice) return false;
        if (selectedCompanyId !== 'all' && d.companyId !== selectedCompanyId) return false;
        if (selectedCategory !== 'all' && d.category !== selectedCategory) return false;
        if (avail < minSeats) return false;
        const hour = Number(d.departureTime.split(':')[0]);
        if (timeWindow === 'morning' && (hour < 4 || hour >= 12)) return false;
        if (timeWindow === 'afternoon' && (hour < 12 || hour >= 18)) return false;
        if (timeWindow === 'evening' && hour < 18) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price') return a.priceEtb - b.priceEtb;
        if (sortBy === 'time') return a.departureTime.localeCompare(b.departureTime);
        const parseMinutes = (tStr: string) => {
          const [h, m] = tStr.split(':').map(Number);
          return h * 60 + m;
        };
        const durA = parseMinutes(a.arrivalTime) - parseMinutes(a.departureTime);
        const durB = parseMinutes(b.arrivalTime) - parseMinutes(b.departureTime);
        return durA - durB;
      });
  }, [
    departures,
    approvedCompanyIds,
    searchQuery,
    maxPrice,
    selectedCompanyId,
    selectedCategory,
    timeWindow,
    minSeats,
    sortBy,
  ]);

  const handleSelectBus = (depId: string) => {
    setSelectedDepartureId(depId);
    setSelectedSeats([]);
    setPassengerPage('seats');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setMaxPrice(2000);
    setSelectedCompanyId('all');
    setSelectedCategory('all');
    setTimeWindow('all');
    setMinSeats(1);
  };

  const renderAmenityIcon = (label: string) => {
    if (/wi-fi/i.test(label)) return <Wifi className="h-3 w-3" />;
    if (/ac/i.test(label)) return <Wind className="h-3 w-3" />;
    if (/usb|charg/i.test(label)) return <Zap className="h-3 w-3" />;
    if (/refresh|water|snack/i.test(label)) return <Coffee className="h-3 w-3" />;
    return <ShieldCheck className="h-3 w-3" />;
  };

  return (
    <div className="min-h-[75vh]">
      <BookingStepper step={1} lang={lang} />

      {/* Top Route Summary Header */}
      <div className="bg-gradient-to-r from-[#004D2C] to-[#006B3C] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xl sm:text-2xl font-extrabold">
                <span>{getCityName(searchQuery.originCityId, lang)}</span>
                <ArrowRight className="h-5 w-5 text-[#F5C242]" />
                <span>{getCityName(searchQuery.destCityId, lang)}</span>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-emerald-100">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#F5C242]" />
                  {searchQuery.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-[#F5C242]" />
                  {searchQuery.passengers}{' '}
                  {searchQuery.passengers === 1
                    ? t(lang, 'passengerSingular')
                    : t(lang, 'passengerPlural')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bus className="h-4 w-4 text-[#F5C242]" />
                  {filteredDepartures.length}{' '}
                  {lang === 'am' ? 'ጉዞዎች ተገኝተዋል' : 'departures found'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="gold"
                size="sm"
                onClick={() => setEditingSearch(!editingSearch)}
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t(lang, 'editSearch')}
              </Button>
            </div>
          </div>

          {editingSearch && (
            <div className="mt-5 bg-white text-[#182822] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
              <div>
                <label className="text-[11px] font-bold uppercase text-[#66736D] block mb-1">
                  {t(lang, 'departureCity')}
                </label>
                <select
                  value={searchQuery.originCityId}
                  onChange={(e) =>
                    setSearchQuery((p) => ({ ...p, originCityId: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm font-semibold"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'am' ? c.nameAm : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setSearchQuery((p) => ({
                      ...p,
                      originCityId: p.destCityId,
                      destCityId: p.originCityId,
                    }))
                  }
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </Button>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#66736D] block mb-1">
                  {t(lang, 'destinationCity')}
                </label>
                <select
                  value={searchQuery.destCityId}
                  onChange={(e) =>
                    setSearchQuery((p) => ({ ...p, destCityId: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm font-semibold"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {lang === 'am' ? c.nameAm : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#66736D] block mb-1">
                  {t(lang, 'travelDate')}
                </label>
                <input
                  type="date"
                  value={searchQuery.date}
                  onChange={(e) =>
                    setSearchQuery((p) => ({ ...p, date: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-[#66736D] block mb-1">
                  {t(lang, 'passengers')}
                </label>
                <select
                  value={searchQuery.passengers}
                  onChange={(e) => {
                    const count = Number(e.target.value);
                    setSearchQuery((p) => ({ ...p, passengers: count }));
                    setMinSeats(count);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm font-semibold"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <Button variant="primary" onClick={() => setEditingSearch(false)}>
                {lang === 'am' ? 'አዘምን' : 'Update'}
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Filter Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold text-[#182822] flex items-center gap-2 text-base">
                <Filter className="h-4 w-4 text-[#006B3C]" />
                {t(lang, 'filters')}
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-[#006B3C] hover:underline cursor-pointer"
              >
                {lang === 'am' ? 'ዳግም አስጀምር' : 'Reset'}
              </button>
            </div>

            <div className="space-y-5">
              {/* Price Range */}
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#66736D]">{t(lang, 'priceRange')}</span>
                  <span className="text-[#004D2C]">{formatEtb(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={700}
                  max={2200}
                  step={50}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[#006B3C]"
                />
              </div>

              {/* Bus Company */}
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                  {t(lang, 'busCompany')}
                </label>
                <select
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-medium"
                >
                  <option value="all">{t(lang, 'allCompanies')}</option>
                  {companies
                    .filter((c) => c.status === 'Approved')
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === 'am' ? c.nameAm : c.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Departure Time */}
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                  {t(lang, 'departureTime')}
                </label>
                <select
                  value={timeWindow}
                  onChange={(e) => setTimeWindow(e.target.value as typeof timeWindow)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-medium"
                >
                  <option value="all">{t(lang, 'allTimes')}</option>
                  <option value="morning">{t(lang, 'morning')}</option>
                  <option value="afternoon">{t(lang, 'afternoon')}</option>
                  <option value="evening">{t(lang, 'evening')}</option>
                </select>
              </div>

              {/* Bus Category */}
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                  {t(lang, 'busCategory')}
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as typeof selectedCategory)
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-medium"
                >
                  <option value="all">{t(lang, 'allCategories')}</option>
                  <option value="VIP Executive">VIP Executive</option>
                  <option value="Luxury Coach">Luxury Coach</option>
                  <option value="Standard Express">Standard Express</option>
                </select>
              </div>

              {/* Available Seats */}
              <div>
                <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                  {t(lang, 'minSeats')}
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={minSeats}
                  onChange={(e) => setMinSeats(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-semibold"
                />
              </div>

              <div className="pt-3 border-t border-[#EDF1EE]">
                <button
                  type="button"
                  onClick={() => setSimulatedError(!simulatedError)}
                  className="text-[11px] font-semibold text-[#66736D] hover:text-[#D62828] cursor-pointer"
                >
                  {simulatedError ? 'Clear Simulated Error' : t(lang, 'simulateError')}
                </button>
              </div>
            </div>
          </Card>
        </aside>

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sort bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E2E8E4] rounded-2xl px-4 py-3">
            <p className="text-sm font-semibold text-[#182822]">
              {filteredDepartures.length}{' '}
              {lang === 'am' ? 'አውቶቡሶች ዝግጁ ናቸው' : 'available departures'}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#66736D]">
                {t(lang, 'sortBy')}:
              </span>
              <button
                type="button"
                onClick={() => setSortBy('price')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  sortBy === 'price'
                    ? 'bg-[#006B3C] text-white'
                    : 'bg-[#F5F7F6] text-[#182822] hover:bg-[#E8F3ED]'
                }`}
              >
                {t(lang, 'lowestPrice')}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('time')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  sortBy === 'time'
                    ? 'bg-[#006B3C] text-white'
                    : 'bg-[#F5F7F6] text-[#182822] hover:bg-[#E8F3ED]'
                }`}
              >
                {t(lang, 'earliestDeparture')}
              </button>
              <button
                type="button"
                onClick={() => setSortBy('duration')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  sortBy === 'duration'
                    ? 'bg-[#006B3C] text-white'
                    : 'bg-[#F5F7F6] text-[#182822] hover:bg-[#E8F3ED]'
                }`}
              >
                {lang === 'am' ? 'አጭር ጉዞ' : 'Shortest Journey'}
              </button>
            </div>
          </div>

          {simulatedError ? (
            <AlertBanner
              type="error"
              title={
                lang === 'am'
                  ? 'የአገልግሎት ግንኙነት ተቋርጧል'
                  : 'Unable to reach live departure schedules'
              }
              message={
                lang === 'am'
                  ? 'እባክዎ የኢንተርኔት ግንኙነትዎን ያረጋግጡ እና እንደገና ይሞክሩ።'
                  : 'Please check your connection and try again.'
              }
              action={
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => setSimulatedError(false)}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  {t(lang, 'retrySearch')}
                </Button>
              }
            />
          ) : loading ? (
            <Card className="py-16 flex flex-col items-center justify-center gap-3 text-[#004D2C]">
              <Loader2 className="h-8 w-8 animate-spin" />
              <p className="text-sm font-semibold">{t(lang, 'loadingResults')}</p>
            </Card>
          ) : filteredDepartures.length === 0 ? (
            <EmptyState
              title={t(lang, 'emptyResultsTitle')}
              description={t(lang, 'emptyResultsDesc')}
              action={
                <div className="flex flex-wrap gap-2">
                  <Button variant="primary" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() =>
                      setSearchQuery((p) => ({
                        ...p,
                        originCityId: 'addis-ababa',
                        destCityId: 'bahir-dar',
                      }))
                    }
                  >
                    View Addis Ababa → Bahir Dar
                  </Button>
                </div>
              }
            />
          ) : (
            filteredDepartures.map((dep) => {
              const comp = companies.find((c) => c.id === dep.companyId)!;
              const availCount = dep.seats.filter(
                (s) => s.status === 'available'
              ).length;

              return (
                <Card
                  key={dep.id}
                  className="hover:border-[#006B3C]/50 hover:shadow-md transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Left: Company & Timeline */}
                    <div className="flex-1 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <CompanyLogoBadge company={comp} size="md" />
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-base font-extrabold text-[#182822]">
                                {lang === 'am' ? comp.nameAm : comp.name}
                              </h3>
                              <StatusBadge
                                status={dep.category}
                                tone={
                                  dep.category === 'VIP Executive'
                                    ? 'gold'
                                    : dep.category === 'Luxury Coach'
                                    ? 'green'
                                    : 'gray'
                                }
                              />
                            </div>
                            <p className="text-xs text-[#66736D] flex items-center gap-1 mt-0.5">
                              <MapPin className="h-3.5 w-3.5 text-[#006B3C]" />
                              <span>
                                {lang === 'am'
                                  ? dep.departureStationAm
                                  : dep.departureStationEn}
                              </span>
                            </p>
                          </div>
                        </div>

                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            availCount <= 10
                              ? 'bg-[#FDECEC] text-[#A81C1C]'
                              : 'bg-[#E6F4ED] text-[#004D2C]'
                          }`}
                        >
                          {availCount} {t(lang, 'seatsAvailable')}
                        </span>
                      </div>

                      {/* Airline-style Horizontal Journey Timeline */}
                      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-5 bg-[#F8FAF9] border border-[#EDF1EE] rounded-xl px-4 py-3.5">
                        <div>
                          <p className="text-xl font-extrabold text-[#182822] leading-none">
                            {dep.departureTime}
                          </p>
                          <p className="text-xs font-semibold text-[#66736D] mt-1">
                            {getCityName(dep.originCityId, lang)}
                          </p>
                        </div>

                        <div className="flex flex-col items-center px-2">
                          <span className="text-[11px] font-bold text-[#004D2C] inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {lang === 'am' ? dep.durationTextAm : dep.durationTextEn}
                          </span>
                          <div className="w-full flex items-center my-1">
                            <span className="h-2.5 w-2.5 rounded-full bg-[#006B3C]" />
                            <div className="flex-1 border-t-2 border-dashed border-[#006B3C]/40 mx-1 relative">
                              <Bus className="h-3.5 w-3.5 text-[#006B3C] bg-[#F8FAF9] px-0.5 absolute left-1/2 -translate-x-1/2 -top-2" />
                            </div>
                            <span className="h-2.5 w-2.5 rounded-full bg-[#F5C242] ring-2 ring-[#004D2C]" />
                          </div>
                          <span className="text-[10px] font-semibold text-[#66736D]">
                            {lang === 'am' ? 'ቀጥተኛ ጉዞ • 50 መቀመጫ' : 'Direct • 50-Seat Coach'}
                          </span>
                        </div>

                        <div className="text-right">
                          <p className="text-xl font-extrabold text-[#182822] leading-none">
                            {dep.arrivalTime}
                          </p>
                          <p className="text-xs font-semibold text-[#66736D] mt-1">
                            {getCityName(dep.destCityId, lang)}
                          </p>
                        </div>
                      </div>

                      {/* Amenities */}
                      <div className="flex flex-wrap gap-1.5">
                        {dep.amenities.map((a) => (
                          <span
                            key={a}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F7F6] text-[11px] font-semibold text-[#4E5C55]"
                          >
                            {renderAmenityIcon(a)}
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right: Price & Action */}
                    <div className="lg:border-l lg:border-[#EDF1EE] lg:pl-6 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 min-w-[180px]">
                      <div className="lg:text-right">
                        <p className="text-xs font-semibold text-[#66736D]">
                          {t(lang, 'perPassenger')}
                        </p>
                        <p className="text-2xl font-extrabold text-[#004D2C] tracking-tight">
                          {formatEtb(dep.priceEtb)}
                        </p>
                      </div>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handleSelectBus(dep.id)}
                        className="lg:w-full"
                      >
                        <span>{t(lang, 'selectSeats')}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
