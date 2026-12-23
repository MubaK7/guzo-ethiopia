import React from 'react';
import { DoorOpen, LifeBuoy } from 'lucide-react';
import { Language, SeatRecord } from '../types';
import { t } from '../i18n';

interface SeatMap50Props {
  seats: SeatRecord[];
  selectedSeats: number[];
  onSeatClick: (seat: SeatRecord) => void;
  mode: 'passenger' | 'company';
  lang: Language;
}

/**
 * Exact 50-seat Ethiopian Intercity Coach Layout:
 * - Rows 1..11: 4 seats per row (2 left, AISLE, 2 right) => Seats 1..44
 * - Row 12 (penultimate): Seat 45 on left, open interior space on right => 1 seat
 * - Row 13 (rear bench): 5 equally spaced seats across full width => Seats 46..50
 * Total = 44 + 1 + 5 = 50 seats
 */
export const SeatMap50: React.FC<SeatMap50Props> = ({
  seats,
  selectedSeats,
  onSeatClick,
  mode,
  lang,
}) => {
  const seatByNum = new Map<number, SeatRecord>();
  seats.forEach((s) => seatByNum.set(s.number, s));

  const renderSeatButton = (seatNum: number) => {
    const seat = seatByNum.get(seatNum) || { number: seatNum, status: 'available' as const };
    const isSelected = selectedSeats.includes(seatNum);

    let styleClass = '';
    let subBadge = '';
    let disabled = false;

    if (isSelected) {
      styleClass =
        'bg-[#F5C242] border-[#B8860B] text-[#182822] shadow-md ring-2 ring-[#F5C242]/50 scale-[1.03]';
    } else if (seat.status === 'available') {
      styleClass =
        'bg-[#EEF8F2] border-[#006B3C] text-[#004D2C] hover:bg-[#D9EFE3] hover:shadow-sm cursor-pointer';
    } else if (seat.status === 'held') {
      styleClass =
        'bg-[#FDECEC] border-[#E07A7A] text-[#9B1C1C] opacity-90 ' +
        (mode === 'company' ? 'cursor-pointer hover:ring-2 hover:ring-[#D62828]/30' : 'cursor-not-allowed');
      disabled = mode === 'passenger';
    } else if (seat.status === 'cancelled') {
      styleClass =
        'bg-[#FFF6E0] border-[#D9A726] text-[#7A5400] ' +
        (mode === 'company' ? 'cursor-pointer' : 'cursor-not-allowed');
      disabled = mode === 'passenger';
    } else {
      // booked ('online' or 'station')
      if (mode === 'company') {
        styleClass =
          seat.status === 'station'
            ? 'bg-[#D6E6DD] border-[#2C6B4B] text-[#182822] cursor-pointer hover:ring-2 hover:ring-[#006B3C]/30'
            : 'bg-[#DCE7F2] border-[#3B6D96] text-[#13324D] cursor-pointer hover:ring-2 hover:ring-[#3B6D96]/30';
        subBadge = seat.status === 'station' ? 'STN' : 'WEB';
      } else {
        styleClass = 'bg-[#E5E8E6] border-[#B8C2BC] text-[#66736D] cursor-not-allowed';
        disabled = true;
      }
    }

    return (
      <button
        key={seatNum}
        type="button"
        disabled={disabled}
        onClick={() => onSeatClick(seat)}
        title={
          seat.passengerName
            ? `Seat ${seatNum} • ${seat.passengerName} (${seat.bookingRef})`
            : `Seat ${seatNum} • ${seat.status}`
        }
        aria-label={`Seat ${seatNum} ${isSelected ? 'Selected' : seat.status}`}
        className={`relative group flex flex-col items-center justify-center h-12 sm:h-13 w-full min-w-[44px] rounded-xl border-2 transition-all duration-150 select-none ${styleClass}`}
      >
        {/* Top headrest contour resembling realistic bus seat */}
        <span
          className={`w-7 h-1.5 rounded-full mb-0.5 transition-colors ${
            isSelected
              ? 'bg-[#996E00]/50'
              : seat.status === 'available'
              ? 'bg-[#006B3C]/30'
              : 'bg-black/15'
          }`}
        />
        <span className="text-xs sm:text-sm font-extrabold leading-none">{seatNum}</span>
        {subBadge && (
          <span className="text-[8px] font-extrabold tracking-tight mt-0.5 opacity-80">
            {subBadge}
          </span>
        )}
      </button>
    );
  };

  // Build 11 standard 4-seat rows: 1..44
  const fourSeatRows = Array.from({ length: 11 }, (_, idx) => {
    const start = idx * 4 + 1;
    return [start, start + 1, start + 2, start + 3];
  });

  return (
    <div className="w-full">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mb-5 bg-[#F5F7F6] p-3 rounded-xl border border-[#E2E8E4]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
          <span className="h-4 w-4 rounded bg-[#EEF8F2] border-2 border-[#006B3C]" />
          <span>{t(lang, 'seatLegendAvailable')}</span>
        </div>
        {mode === 'passenger' ? (
          <>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
              <span className="h-4 w-4 rounded bg-[#F5C242] border-2 border-[#B8860B]" />
              <span>{t(lang, 'seatLegendSelected')}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
              <span className="h-4 w-4 rounded bg-[#E5E8E6] border-2 border-[#B8C2BC]" />
              <span>{t(lang, 'seatLegendBooked')}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
              <span className="h-4 w-4 rounded bg-[#FDECEC] border-2 border-[#E07A7A]" />
              <span>{t(lang, 'seatLegendHeld')}</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
              <span className="h-4 w-4 rounded bg-[#DCE7F2] border-2 border-[#3B6D96]" />
              <span>{lang === 'am' ? 'የመስመር ላይ (WEB)' : 'Online Booking'}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
              <span className="h-4 w-4 rounded bg-[#D6E6DD] border-2 border-[#2C6B4B]" />
              <span>{lang === 'am' ? 'የተርሚናል ሽያጭ (STN)' : 'Station Booking'}</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#182822]">
              <span className="h-4 w-4 rounded bg-[#FDECEC] border-2 border-[#E07A7A]" />
              <span>{t(lang, 'seatLegendHeld')}</span>
            </div>
          </>
        )}
      </div>

      {/* Bus Chassis Outline */}
      <div className="mx-auto max-w-[380px] sm:max-w-[420px] rounded-[2.25rem] border-[3px] border-[#182822]/20 bg-white shadow-lg overflow-hidden">
        {/* Front Windshield Header */}
        <div className="bg-gradient-to-b from-[#004D2C] to-[#006B3C] text-white px-5 pt-4 pb-3 text-center">
          <div className="mx-auto w-24 h-1.5 rounded-full bg-[#F5C242]/80 mb-2" />
          <p className="text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#F5C242]">
            {t(lang, 'frontOfBus')}
          </p>
          <p className="text-xs text-emerald-100 mt-0.5">{t(lang, 'driverEntrance')}</p>
        </div>

        {/* Driver & Entrance Deck */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b-2 border-dashed border-[#E2E8E4] bg-[#F8FAF9] flex items-center justify-between">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-[#D4DDD8] text-[#182822]">
            <LifeBuoy className="h-4 w-4 text-[#006B3C]" />
            <span className="text-[11px] font-bold">
              {lang === 'am' ? 'ሹፌር' : 'Driver'}
            </span>
          </div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#66736D]">
            50-Seat Coach
          </div>
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#E6F4ED] border border-[#B7DFCA] text-[#004D2C]">
            <DoorOpen className="h-4 w-4" />
            <span className="text-[11px] font-bold">
              {lang === 'am' ? 'መግቢያ' : 'Entry'}
            </span>
          </div>
        </div>

        {/* Seat Cabin */}
        <div className="p-4 sm:p-5 space-y-2.5 bg-white">
          {/* Rows 1-11: 4 columns with central aisle */}
          {fourSeatRows.map((row, rIdx) => (
            <div
              key={rIdx}
              className="grid grid-cols-[1fr_1fr_34px_1fr_1fr] sm:grid-cols-[1fr_1fr_42px_1fr_1fr] gap-2 items-center"
            >
              {renderSeatButton(row[0])}
              {renderSeatButton(row[1])}
              <div className="flex items-center justify-center">
                {rIdx === 0 || rIdx === 5 || rIdx === 10 ? (
                  <span className="text-[9px] font-bold tracking-widest text-[#9AA69F] -rotate-90 sm:rotate-0">
                    {rIdx === 5 ? t(lang, 'aisle') : '•'}
                  </span>
                ) : (
                  <span className="h-1 w-1 rounded-full bg-[#DCE4DF]" />
                )}
              </div>
              {renderSeatButton(row[2])}
              {renderSeatButton(row[3])}
            </div>
          ))}

          {/* Penultimate Row (Row 12): Seat 45 on left, remaining space open for bus interior */}
          <div className="grid grid-cols-[1fr_1fr_34px_1fr_1fr] sm:grid-cols-[1fr_1fr_42px_1fr_1fr] gap-2 items-center pt-1">
            {renderSeatButton(45)}
            <div className="col-span-4 h-12 sm:h-13 rounded-xl border border-dashed border-[#D4DDD8] bg-[#F8FAF9] flex items-center justify-center px-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#66736D]">
                {lang === 'am' ? 'የሻንጣ እና መጠጥ ቦታ' : 'Cabin Service / Interior Space'}
              </span>
            </div>
          </div>

          {/* Final Row (Row 13): Five equally spaced seats 46, 47, 48, 49, 50 */}
          <div className="pt-2 border-t border-dashed border-[#E2E8E4]">
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2 items-center">
              {[46, 47, 48, 49, 50].map((num) => renderSeatButton(num))}
            </div>
          </div>
        </div>

        {/* Rear Bumper */}
        <div className="bg-[#EDF2EF] px-5 py-2.5 text-center border-t border-[#E2E8E4]">
          <p className="text-[10px] font-extrabold tracking-[0.2em] uppercase text-[#66736D]">
            {t(lang, 'rearOfBus')}
          </p>
        </div>
      </div>
    </div>
  );
};
