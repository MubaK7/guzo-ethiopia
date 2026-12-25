import React, { useMemo, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  HeadphonesIcon,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Users,
} from 'lucide-react';
import { formatEtb } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { t } from '../../i18n';
import { Button, Card, CompanyLogoBadge } from '../DesignSystem';
import {
  AnimatedRouteNetwork,
  EASE_CORPORATE,
  FadeInSection,
  Tilt3DCard,
} from '../MotionPrimitives';

const RECOMMENDED_ROUTES = [
  { origin: 'addis-ababa', dest: 'bahir-dar', duration: '9h 30m', fromEtb: 1100 },
  { origin: 'addis-ababa', dest: 'hawassa', duration: '4h 30m', fromEtb: 850 },
  { origin: 'addis-ababa', dest: 'gondar', duration: '11h 30m', fromEtb: 1650 },
  { origin: 'addis-ababa', dest: 'jimma', duration: '6h 30m', fromEtb: 980 },
  { origin: 'addis-ababa', dest: 'dire-dawa', duration: '8h 00m', fromEtb: 1200 },
  { origin: 'addis-ababa', dest: 'mekelle', duration: '12h 00m', fromEtb: 1750 },
];

const FAQ_ITEMS = [
  {
    qEn: 'How do I choose my exact seat on the bus?',
    qAm: 'በአውቶቡሱ ውስጥ የሚፈልጉትን መቀመጫ እንዴት እመርጣለሁ?',
    aEn: 'After searching your route and selecting a bus, you will view the live 50-seat layout—including the 5-seat rear bench—and tap any green available seat before paying.',
    aAm: 'መስመርዎን ፈልገው አውቶቡስ ከመረጡ በኋላ የ50 መቀመጫ ካርታውን አይተው የሚፈልጉትን አረንጓዴ ክፍት መቀመጫ መምረጥ ይችላሉ።',
  },
  {
    qEn: 'Which Ethiopian payment methods are accepted?',
    qAm: 'የትኞቹ የኢትዮጵያ የክፍያ ዘዴዎች ተቀባይነት አላቸው?',
    aEn: 'GUZO supports Telebirr, Commercial Bank of Ethiopia (CBE), Awash Bank, Bank of Abyssinia, and Dashen Bank. We never ask for banking passwords or PINs.',
    aAm: 'ጉዞ ቴሌብር፣ የኢትዮጵያ ንግድ ባንክ፣ አዋሽ ባንክ፣ አቢሲኒያ ባንክ እና ዳሽን ባንክን ይደግፋል። የባንክ የይለፍ ቃልዎን አንጠይቅም።',
  },
  {
    qEn: 'Can I cancel or reschedule my ticket after booking?',
    qAm: 'ትኬት ከቆረጥኩ በኋላ መሰረዝ ወይም ቀን መቀየር እችላለሁ?',
    aEn: 'Yes. Open Manage Booking anytime to view your reservation, download your QR e-ticket, or request a cancellation according to operator refund rules.',
    aAm: 'አዎ። በማንኛውም ጊዜ “ቦታ ማስያዣ ያስተዳድሩ” የሚለውን በመክፈት QR ትኬትዎን ማውረድ ወይም የስረዛ ጥያቄ ማቅረብ ይችላሉ።',
  },
  {
    qEn: 'What should I bring when boarding the coach?',
    qAm: 'በመሳፈር ጊዜ ምን መያዝ አለብኝ?',
    aEn: 'Bring your GUZO electronic QR ticket (on your phone or printed) along with a valid Ethiopian ID card, driver license, or passport at least 30 minutes before departure.',
    aAm: 'ከመነሻ 30 ደቂቃ ቀድመው የጉዞ QR ትኬትዎን (በሞባይል ወይም በወረቀት) እና ትክክለኛ መታወቂያ ወይም ፓስፖርት ይያዙ።',
  },
];

export const Homepage: React.FC = () => {
  const {
    lang,
    cities,
    searchQuery,
    setSearchQuery,
    setPassengerPage,
    companies,
  } = useApp();

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [originQuery, setOriginQuery] = useState('');
  const [destQuery, setDestQuery] = useState('');
  const [originOpen, setOriginOpen] = useState(false);
  const [destOpen, setDestOpen] = useState(false);

  // Subtle hardware-accelerated 3D parallax in Hero
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 60, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 60, damping: 20 });
  const bgX = useTransform(smoothX, [-0.5, 0.5], ['-12px', '12px']);
  const bgY = useTransform(smoothY, [-0.5, 0.5], ['-8px', '8px']);
  const arcX = useTransform(smoothX, [-0.5, 0.5], ['16px', '-16px']);
  const arcY = useTransform(smoothY, [-0.5, 0.5], ['10px', '-10px']);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const approvedCompanies = companies.filter((c) => c.status === 'Approved');
  const destinationCities = cities.filter((c) => c.id !== 'addis-ababa' && c.image);

  const cityLabel = (id: string) => {
    const c = cities.find((x) => x.id === id);
    return c ? (lang === 'am' ? c.nameAm : c.nameEn) : id;
  };

  const filteredOriginCities = useMemo(() => {
    const q = originQuery.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter(
      (c) =>
        c.nameEn.toLowerCase().includes(q) ||
        c.nameAm.toLowerCase().includes(q) ||
        c.regionEn.toLowerCase().includes(q)
    );
  }, [cities, originQuery]);

  const filteredDestCities = useMemo(() => {
    const q = destQuery.trim().toLowerCase();
    if (!q) return cities;
    return cities.filter(
      (c) =>
        c.nameEn.toLowerCase().includes(q) ||
        c.nameAm.toLowerCase().includes(q) ||
        c.regionEn.toLowerCase().includes(q)
    );
  }, [cities, destQuery]);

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
      {/* 1. CINEMATIC 3D HERO SECTION */}
      <section
        id="booking-panel"
        onMouseMove={handleHeroMouseMove}
        className="relative overflow-hidden bg-[#002917]"
      >
        {/* Parallax Luxury Ethiopian Coach Background */}
        <motion.div
          style={{ x: bgX, y: bgY, scale: 1.05 }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/hero-bus.jpg"
            alt="Modern Ethiopian luxury intercity coach traversing the Ethiopian highlands"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#002414]/95 via-[#003E23]/80 to-[#002917]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#002414]/90 via-transparent to-[#002414]/30" />
        </motion.div>

        {/* Subtle Floating 3D Animated Route Network */}
        <motion.div
          style={{ x: arcX, y: arcY }}
          className="hidden lg:block absolute right-0 top-6 w-[560px] opacity-85 will-change-transform"
        >
          <AnimatedRouteNetwork />
        </motion.div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_CORPORATE }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-dark text-[#F5C242] text-xs font-bold tracking-wide mb-5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {lang === 'am'
                ? 'የኢትዮጵያ ቀዳሚ የከተማ አቋራጭ ጉዞ መድረክ'
                : 'Connecting Ethiopia, One Journey at a Time'}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_CORPORATE }}
              className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-white tracking-tight leading-[1.1]"
            >
              {lang === 'am'
                ? 'ኢትዮጵያን ያግኙ። በጉዞ ይጓዙ።'
                : 'Discover Ethiopia. Travel with GUZO.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_CORPORATE }}
              className="mt-4 text-base sm:text-lg text-emerald-50/90 max-w-xl leading-relaxed"
            >
              {lang === 'am'
                ? 'በመላው ኢትዮጵያ የከተማ አቋራጭ ጉዞዎችን ለማግኘት እና ትኬት ለመቁረጥ ታማኝ መድረክዎ።'
                : 'Your trusted platform for discovering and booking intercity journeys across Ethiopia.'}
            </motion.p>
          </div>

          {/* 2. AIRLINE-GRADE BOOKING SEARCH PANEL */}
          <motion.form
            onSubmit={handleSearchSubmit}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: EASE_CORPORATE }}
            className="mt-9 sm:mt-11 bg-white rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.28)] border border-white/40 p-4 sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#EDF1EE]">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#006B3C]" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#004D2C]">
                  {lang === 'am' ? 'የጉዞ ፍለጋ' : 'Book Intercity Coach'}
                </span>
              </div>
              <span className="text-xs font-medium text-[#5C6B64]">
                {lang === 'am'
                  ? '50 መቀመጫ • ቀጥታ የመቀመጫ ምርጫ • ፈጣን QR ትኬት'
                  : '50-Seat Live Map • Verified Operators • Instant QR Ticket'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              {/* From (Autocomplete) */}
              <div className="md:col-span-3 relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B64] mb-1.5">
                  {lang === 'am' ? 'መነሻ (From)' : 'From'}
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-[#006B3C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={originOpen ? originQuery : cityLabel(searchQuery.originCityId)}
                    onFocus={() => {
                      setOriginOpen(true);
                      setOriginQuery('');
                    }}
                    onBlur={() => setTimeout(() => setOriginOpen(false), 160)}
                    onChange={(e) => setOriginQuery(e.target.value)}
                    placeholder={lang === 'am' ? 'ከተማ ይፈልጉ...' : 'Search city...'}
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-bold text-[#14211C] focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                  />
                </div>
                {originOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#E0E6E2] shadow-xl max-h-56 overflow-y-auto z-30 p-1">
                    {filteredOriginCities.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseDown={() => {
                          setSearchQuery((p) => ({ ...p, originCityId: c.id }));
                          setOriginOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#E8F3ED] transition-colors cursor-pointer"
                      >
                        <p className="text-sm font-bold text-[#14211C]">
                          {lang === 'am' ? c.nameAm : c.nameEn}
                        </p>
                        <p className="text-[11px] text-[#5C6B64]">
                          {lang === 'am' ? c.regionAm : c.regionEn}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Swap */}
              <div className="md:col-span-1 flex justify-center pb-1">
                <button
                  type="button"
                  onClick={handleSwap}
                  title={t(lang, 'swapLocations')}
                  aria-label={t(lang, 'swapLocations')}
                  className="h-10 w-10 rounded-full border border-[#D4DDD8] bg-[#E8F3ED] text-[#006B3C] hover:bg-[#006B3C] hover:text-white transition-all hover:rotate-180 duration-300 flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              {/* To (Autocomplete) */}
              <div className="md:col-span-3 relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B64] mb-1.5">
                  {lang === 'am' ? 'መድረሻ (To)' : 'To'}
                </label>
                <div className="relative">
                  <MapPin className="h-4 w-4 text-[#D62828] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={destOpen ? destQuery : cityLabel(searchQuery.destCityId)}
                    onFocus={() => {
                      setDestOpen(true);
                      setDestQuery('');
                    }}
                    onBlur={() => setTimeout(() => setDestOpen(false), 160)}
                    onChange={(e) => setDestQuery(e.target.value)}
                    placeholder={lang === 'am' ? 'መድረሻ ከተማ...' : 'Search destination...'}
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-bold text-[#14211C] focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                  />
                </div>
                {destOpen && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#E0E6E2] shadow-xl max-h-56 overflow-y-auto z-30 p-1">
                    {filteredDestCities.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onMouseDown={() => {
                          setSearchQuery((p) => ({ ...p, destCityId: c.id }));
                          setDestOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#E8F3ED] transition-colors cursor-pointer"
                      >
                        <p className="text-sm font-bold text-[#14211C]">
                          {lang === 'am' ? c.nameAm : c.nameEn}
                        </p>
                        <p className="text-[11px] text-[#5C6B64]">
                          {lang === 'am' ? c.regionAm : c.regionEn}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Departure Date */}
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B64] mb-1.5">
                  {lang === 'am' ? 'የመነሻ ቀን' : 'Departure'}
                </label>
                <div className="relative">
                  <Calendar className="h-4 w-4 text-[#006B3C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={searchQuery.date}
                    onChange={(e) =>
                      setSearchQuery((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full pl-9 pr-2 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-bold text-[#14211C] focus:outline-none focus:border-[#006B3C]"
                  />
                </div>
              </div>

              {/* Passengers */}
              <div className="md:col-span-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C6B64] mb-1.5">
                  {lang === 'am' ? 'ተሳፋሪ' : 'Pax'}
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
                    className="w-full pl-8 pr-2 py-3 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-bold text-[#14211C] focus:outline-none focus:border-[#006B3C]"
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
                <Button type="submit" variant="primary" size="lg" className="w-full py-3">
                  <Search className="h-4 w-4" />
                  <span>{t(lang, 'searchBuses')}</span>
                </Button>
              </div>
            </div>

            {/* Quick Route Chips */}
            <div className="mt-4 pt-4 border-t border-[#EDF1EE] flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C6B64] mr-1">
                {lang === 'am' ? 'ታዋቂ መስመሮች፡' : 'Trending:'}
              </span>
              {RECOMMENDED_ROUTES.map((qr) => (
                <button
                  key={`${qr.origin}-${qr.dest}`}
                  type="button"
                  onClick={() => selectQuickRoute(qr.origin, qr.dest)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F4F6F5] hover:bg-[#E8F3ED] text-xs font-semibold text-[#14211C] hover:text-[#004D2C] border border-[#E0E6E2] transition-colors cursor-pointer"
                >
                  <span>{cityLabel(qr.origin)}</span>
                  <ArrowRight className="h-3 w-3 text-[#006B3C]" />
                  <span>{cityLabel(qr.dest)}</span>
                </button>
              ))}
            </div>
          </motion.form>
        </div>
      </section>

      {/* 3. POPULAR DESTINATIONS (Interactive 3D Depth Cards) */}
      <section id="destinations-section" className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
        <FadeInSection>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#006B3C]">
                {lang === 'am' ? 'መዳረሻዎች' : 'EXPLORE ETHIOPIA'}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#14211C] tracking-tight">
                {t(lang, 'popularDestinations')}
              </h2>
              <p className="mt-1.5 text-sm text-[#5C6B64] max-w-xl">
                {t(lang, 'popularDestinationsSub')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {destinationCities.map((city) => (
              <Tilt3DCard
                key={city.id}
                onClick={() => selectQuickRoute('addis-ababa', city.id)}
                className="group cursor-pointer bg-white rounded-2xl border border-[#E0E6E2] overflow-hidden shadow-[0_4px_20px_rgba(0,49,28,0.05)] hover:shadow-[0_14px_34px_rgba(0,49,28,0.12)] hover:border-[#006B3C]/40 transition-shadow flex flex-col"
              >
                <div className="relative h-52 overflow-hidden bg-[#004D2C]">
                  <img
                    src={city.image}
                    alt={city.nameEn}
                    loading="lazy"
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-[#004D2C] shadow-sm">
                    {city.popularRoutesCount} {t(lang, 'availableRoutesLabel')}
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 text-white">
                    <p className="text-[10px] font-bold text-[#F5C242] uppercase tracking-widest">
                      {lang === 'am' ? city.regionAm : city.regionEn}
                    </p>
                    <h3 className="text-xl font-extrabold mt-0.5">
                      {lang === 'am' ? city.nameAm : city.nameEn}
                    </h3>
                  </div>
                </div>
                <div className="p-4 flex items-center justify-between gap-3 mt-auto">
                  <div>
                    <p className="text-xs font-medium text-[#5C6B64]">
                      {lang === 'am' ? city.taglineAm : city.taglineEn}
                    </p>
                    <p className="text-xs font-bold text-[#004D2C] mt-0.5">
                      {lang === 'am'
                        ? `አዲስ አበባ ↔ ${city.nameAm}`
                        : `Addis Ababa ↔ ${city.nameEn}`}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#E8F3ED] text-[#004D2C] text-xs font-bold group-hover:bg-[#006B3C] group-hover:text-white transition-colors">
                    {t(lang, 'exploreBook')}
                  </span>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </FadeInSection>
      </section>

      {/* 4. RECOMMENDED INTERCITY ROUTES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <FadeInSection>
          <div className="mb-7">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#006B3C]">
              {lang === 'am' ? 'ተመራጭ መስመሮች' : 'RECOMMENDED CORRIDORS'}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#14211C]">
              {lang === 'am' ? 'ታዋቂ የከተማ አቋራጭ ጉዞዎች' : 'Popular Intercity Journeys'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {RECOMMENDED_ROUTES.map((rt) => (
              <button
                key={`rec-${rt.dest}`}
                type="button"
                onClick={() => selectQuickRoute(rt.origin, rt.dest)}
                className="text-left bg-white rounded-2xl border border-[#E0E6E2] p-5 hover:border-[#006B3C]/60 hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2 font-extrabold text-[#14211C] text-sm sm:text-base">
                    <span>{cityLabel(rt.origin)}</span>
                    <ArrowRight className="h-4 w-4 text-[#006B3C]" />
                    <span>{cityLabel(rt.dest)}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5C6B64] flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#006B3C]" />
                    <span>Est. {rt.duration} • Direct</span>
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] font-bold uppercase text-[#5C6B64]">From</p>
                  <p className="text-base font-extrabold text-[#004D2C]">
                    {formatEtb(rt.fromEtb)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </FadeInSection>
      </section>

      {/* 5. FEATURED TRANSPORTATION COMPANIES */}
      <section className="bg-white border-y border-[#E0E6E2] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <FadeInSection>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#006B3C]">
                  {lang === 'am' ? 'ታማኝ አጋሮች' : 'LICENSED CARRIERS'}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#14211C]">
                  {t(lang, 'featuredCompanies')}
                </h2>
                <p className="mt-1.5 text-sm text-[#5C6B64] max-w-2xl">
                  {t(lang, 'featuredCompaniesSub')}
                </p>
              </div>
              <Button variant="outline" onClick={() => setPassengerPage('companies')}>
                {lang === 'am' ? 'ሁሉንም ይመልከቱ' : 'View All Companies'}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {approvedCompanies.map((comp) => (
                <Card
                  key={comp.id}
                  className="flex flex-col justify-between hover:border-[#006B3C]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CompanyLogoBadge company={comp} size="md" />
                        <div>
                          <h3 className="font-extrabold text-[#14211C] text-base">
                            {lang === 'am' ? comp.nameAm : comp.name}
                          </h3>
                          <p className="text-xs text-[#5C6B64]">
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
                          className="px-2.5 py-1 rounded-lg bg-[#F4F6F5] text-xs font-semibold text-[#14211C]"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#EDF1EE] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006B3C]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {lang === 'am' ? 'የተረጋገጠ ኦፕሬተር' : 'Verified Operator'}
                    </span>
                    <button
                      type="button"
                      onClick={() => selectQuickRoute('addis-ababa', 'bahir-dar')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#006B3C] hover:text-[#004D2C] cursor-pointer"
                    >
                      <span>{t(lang, 'viewDepartures')}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* 6. WHY TRAVEL WITH GUZO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-10">
        <FadeInSection>
          <div className="rounded-3xl bg-[#00311C] text-white p-8 sm:p-12 border-t-4 border-[#F5C242]">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F5C242]">
                {lang === 'am' ? 'ለምን ጉዞ?' : 'THE GUZO STANDARD'}
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold">
                {lang === 'am'
                  ? 'ለኢትዮጵያ መንገዶች የተነደፈ አስተማማኝ አገልግሎት'
                  : 'Why Travel with GUZO?'}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: <ShieldCheck className="h-6 w-6 text-[#F5C242]" />,
                  title: lang === 'am' ? 'የተረጋገጡ ኩባንያዎች' : 'Verified Carriers Only',
                  desc: lang === 'am'
                    ? 'ሁሉም አውቶቡስ ኩባንያዎች ፈቃዳቸው ተረጋግጦ ይገባሉ።'
                    : 'Every operator is verified before publishing intercity schedules.',
                },
                {
                  icon: <Ticket className="h-6 w-6 text-[#F5C242]" />,
                  title: lang === 'am' ? 'ቀጥታ 50 መቀመጫ ምርጫ' : 'Live 50-Seat Map',
                  desc: lang === 'am'
                    ? 'ያለድግግሞሽ የፈለጉትን መቀመጫ በቅጽበት ይያዙ።'
                    : 'Online and station tickets share one real-time seat inventory.',
                },
                {
                  icon: <CreditCard className="h-6 w-6 text-[#F5C242]" />,
                  title: lang === 'am' ? 'ደህንነቱ የተጠበቀ ክፍያ' : 'Trusted Local Payments',
                  desc: lang === 'am'
                    ? 'በቴሌብር፣ CBE እና ታዋቂ ባንኮች በቀላሉ ይክፈሉ።'
                    : 'Pay securely via Telebirr, CBE, Awash, BoA, or Dashen.',
                },
                {
                  icon: <HeadphonesIcon className="h-6 w-6 text-[#F5C242]" />,
                  title: lang === 'am' ? '24/7 የደንበኛ ድጋፍ' : '24/7 Addis Support Desk',
                  desc: lang === 'am'
                    ? 'በማንኛውም ሰዓት በስልክ ወይም በኢሜይል እናግዝዎታለን።'
                    : 'Round-the-clock assistance for rebooking, tickets, and refunds.',
                },
              ].map((item) => (
                <div key={item.title} className="bg-white/5 border border-white/10 rounded-2xl p-5">
                  <div className="mb-3">{item.icon}</div>
                  <h3 className="font-bold text-base text-white">{item.title}</h3>
                  <p className="mt-1.5 text-xs text-emerald-100/80 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeInSection>
      </section>

      {/* 7. HOW GUZO WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <FadeInSection>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#006B3C]">
              {lang === 'am' ? 'ቀላል ሂደት' : 'EFFORTLESS BOOKING'}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#14211C]">
              {t(lang, 'howItWorks')}
            </h2>
            <p className="mt-2 text-sm text-[#5C6B64]">{t(lang, 'howItWorksSub')}</p>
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
                <h3 className="text-base font-extrabold text-[#14211C]">{step.title}</h3>
                <p className="mt-1.5 text-sm text-[#5C6B64] leading-relaxed">{step.desc}</p>
              </Card>
            ))}
          </div>
        </FadeInSection>
      </section>

      {/* 8. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq-section" className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-10">
        <FadeInSection>
          <div className="text-center mb-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#006B3C]">
              {lang === 'am' ? 'መረጃ' : 'HELP CENTER'}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#14211C]">
              {lang === 'am' ? 'ተደጋጋሚ ጥያቄዎች' : 'Frequently Asked Questions'}
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.qEn}
                  className="bg-white rounded-2xl border border-[#E0E6E2] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-sm sm:text-base text-[#14211C]">
                      {lang === 'am' ? item.qAm : item.qEn}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#006B3C] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#5C6B64] leading-relaxed border-t border-[#F1F4F2] pt-3">
                      {lang === 'am' ? item.aAm : item.aEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </FadeInSection>
      </section>
    </div>
  );
};
