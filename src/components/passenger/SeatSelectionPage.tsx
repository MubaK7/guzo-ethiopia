import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Info,
  MapPin,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatEtb, getCityName } from '../../data/mockData';
import { t } from '../../i18n';
import { SeatRecord } from '../../types';
import {
  AlertBanner,
  BookingStepper,
  Button,
  Card,
  CompanyLogoBadge,
  StatusBadge,
} from '../DesignSystem';
import { SeatMap50 } from '../SeatMap50';

export const SeatSelectionPage: React.FC = () => {
  const {
    lang,
    departures,
    companies,
    selectedDepartureId,
    selectedSeats,
    setSelectedSeats,
    searchQuery,
    setPassengerEntries,
    setPassengerPage,
    currentUser,
  } = useApp();

  const dep =
    departures.find((d) => d.id === selectedDepartureId) || departures[0];
  const comp = companies.find((c) => c.id === dep.companyId)!;
  const maxSelectable = Math.max(1, searchQuery.passengers);

  const handleSeatClick = (seat: SeatRecord) => {
    if (seat.status !== 'available') return;
    setSelectedSeats((prev) => {
      if (prev.includes(seat.number)) {
        return prev.filter((n) => n !== seat.number);
      }
      if (prev.length >= maxSelectable) {
        // Replace oldest if user picks beyond count so interaction stays smooth
        return [...prev.slice(1), seat.number];
      }
      return [...prev, seat.number].sort((a, b) => a - b);
    });
  };

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    const sorted = [...selectedSeats].sort((a, b) => a - b);
    setPassengerEntries(
      sorted.map((seatNum, idx) => ({
        seatNumber: seatNum,
        fullName: idx === 0 && currentUser ? currentUser.fullName : '',
        phone: idx === 0 && currentUser ? currentUser.phone : '',
        email: idx === 0 && currentUser ? currentUser.email : '',
      }))
    );
    setPassengerPage('passengers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalAmount = dep.priceEtb * selectedSeats.length;

  return (
    <div className="min-h-[80vh]">
      <BookingStepper step={2} lang={lang} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => setPassengerPage('search')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006B3C] hover:text-[#004D2C] mb-5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'am' ? 'ወደ ፍለጋ ውጤቶች ተመለስ' : 'Back to Search Results'}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive 50-seat Coach Map */}
          <div className="lg:col-span-7">
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#EDF1EE]">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#182822]">
                    {lang === 'am'
                      ? 'መቀመጫዎን ይምረጡ (50 መቀመጫዎች)'
                      : 'Choose Your Seats (50-Seat Coach)'}
                  </h1>
                  <p className="text-xs sm:text-sm text-[#66736D] mt-0.5">
                    {lang === 'am'
                      ? `እስከ ${maxSelectable} መቀመጫ(ዎች) ይምረጡ። መቀመጫ 45 እና የኋላ 5 መቀመጫዎች (46–50) ታይተዋል።`
                      : `Select up to ${maxSelectable} seat(s). Includes single seat 45 and 5-seat rear bench (46–50).`}
                  </p>
                </div>
                <StatusBadge status={dep.category} tone="gold" />
              </div>

              <SeatMap50
                seats={dep.seats}
                selectedSeats={selectedSeats}
                onSeatClick={handleSeatClick}
                mode="passenger"
                lang={lang}
              />

              <div className="mt-5">
                <AlertBanner
                  type="info"
                  message={
                    lang === 'am'
                      ? 'በክፍያ ጊዜ የመረጡት መቀመጫ ለ10 ደቂቃዎች በጊዜያዊነት ይያዝልዎታል።'
                      : 'Selected seats are held exclusively for 10 minutes once you proceed to checkout.'
                  }
                />
              </div>
            </Card>
          </div>

          {/* Right: Sticky Booking Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Card className="border-t-4 border-t-[#006B3C]">
              <h2 className="text-lg font-extrabold text-[#182822] mb-4">
                {t(lang, 'bookingSummary')}
              </h2>

              <div className="flex items-center gap-3 pb-4 border-b border-[#EDF1EE]">
                <CompanyLogoBadge company={comp} size="md" />
                <div>
                  <p className="font-extrabold text-[#182822]">
                    {lang === 'am' ? comp.nameAm : comp.name}
                  </p>
                  <p className="text-xs text-[#66736D]">{dep.category}</p>
                </div>
              </div>

              <div className="py-4 space-y-3 border-b border-[#EDF1EE] text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#66736D] font-medium">
                    {lang === 'am' ? 'መስመር' : 'Route'}
                  </span>
                  <span className="font-bold text-[#182822] flex items-center gap-1">
                    {getCityName(dep.originCityId, lang)}
                    <ArrowRight className="h-3.5 w-3.5 text-[#006B3C]" />
                    {getCityName(dep.destCityId, lang)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#66736D] font-medium inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#006B3C]" />
                    {t(lang, 'travelDate')}
                  </span>
                  <span className="font-bold text-[#182822]">{dep.date}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#66736D] font-medium inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#006B3C]" />
                    {t(lang, 'departureTime')}
                  </span>
                  <span className="font-bold text-[#182822]">
                    {dep.departureTime} → {dep.arrivalTime}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[#66736D] font-medium inline-flex items-center gap-1.5 shrink-0">
                    <MapPin className="h-3.5 w-3.5 text-[#006B3C]" />
                    {t(lang, 'departureStation')}
                  </span>
                  <span className="font-semibold text-right text-xs text-[#182822]">
                    {lang === 'am' ? dep.departureStationAm : dep.departureStationEn}
                  </span>
                </div>
              </div>

              {/* Selected Seats & Total */}
              <div className="py-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#66736D] font-medium">
                    {t(lang, 'selectedSeats')}
                  </span>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {selectedSeats.length > 0 ? (
                      [...selectedSeats]
                        .sort((a, b) => a - b)
                        .map((sn) => (
                          <span
                            key={sn}
                            className="px-2.5 py-0.5 rounded-lg bg-[#F5C242] text-[#182822] text-xs font-extrabold"
                          >
                            #{sn}
                          </span>
                        ))
                    ) : (
                      <span className="text-xs italic text-[#66736D]">
                        {lang === 'am' ? 'ምንም አልተመረጠም' : 'None selected'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#66736D] font-medium">
                    {t(lang, 'passengers')}
                  </span>
                  <span className="font-bold text-[#182822]">
                    {selectedSeats.length} / {maxSelectable}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#66736D] font-medium">
                    {t(lang, 'pricePerTicket')}
                  </span>
                  <span className="font-bold text-[#182822]">
                    {formatEtb(dep.priceEtb)}
                  </span>
                </div>

                <div className="pt-3 mt-2 border-t-2 border-dashed border-[#E2E8E4] flex items-center justify-between">
                  <span className="text-base font-extrabold text-[#182822]">
                    {t(lang, 'totalAmount')}
                  </span>
                  <span className="text-2xl font-extrabold text-[#004D2C]">
                    {formatEtb(totalAmount)}
                  </span>
                </div>
              </div>

              {selectedSeats.length === 0 && (
                <div className="mb-3 flex items-center gap-2 text-xs text-[#8A6100] bg-[#FEF7E0] border border-[#F5C242]/50 rounded-xl px-3 py-2">
                  <Info className="h-4 w-4 shrink-0" />
                  <span>
                    {t(lang, 'selectExactSeatsHint')} {maxSelectable}{' '}
                    {t(lang, 'seatWord')}
                  </span>
                </div>
              )}

              <Button
                variant="primary"
                size="lg"
                disabled={selectedSeats.length === 0}
                onClick={handleContinue}
                className="w-full"
              >
                <span>{t(lang, 'continueToPassenger')}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
