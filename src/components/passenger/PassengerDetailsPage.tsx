import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatEtb, getCityName } from '../../data/mockData';
import { t } from '../../i18n';
import {
  AlertBanner,
  BookingStepper,
  Button,
  Card,
  CompanyLogoBadge,
} from '../DesignSystem';

export const PassengerDetailsPage: React.FC = () => {
  const {
    lang,
    departures,
    companies,
    selectedDepartureId,
    selectedSeats,
    passengerEntries,
    setPassengerEntries,
    setPassengerPage,
  } = useApp();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const dep =
    departures.find((d) => d.id === selectedDepartureId) || departures[0];
  const comp = companies.find((c) => c.id === dep.companyId)!;

  const updateEntry = (
    idx: number,
    field: 'fullName' | 'phone' | 'email',
    value: string
  ) => {
    setPassengerEntries((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ethPhoneRegex = /^(\+251|0)(9|7)\d{8}$/;

    for (const entry of passengerEntries) {
      if (entry.fullName.trim().length < 3) {
        setErrorMsg(
          `Please enter the full name for Seat #${entry.seatNumber}.`
        );
        return;
      }
      const normalized = entry.phone.replace(/\s|-/g, '');
      if (!ethPhoneRegex.test(normalized)) {
        setErrorMsg(
          `Please enter a valid Ethiopian phone number for Seat #${entry.seatNumber} (e.g. +251 911 234 567 or 0911234567).`
        );
        return;
      }
    }
    setErrorMsg(null);
    setPassengerPage('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalAmount = dep.priceEtb * passengerEntries.length;

  return (
    <div className="min-h-[80vh]">
      <BookingStepper step={3} lang={lang} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => setPassengerPage('seats')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006B3C] hover:text-[#004D2C] mb-5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {t(lang, 'backToSeats')}
        </button>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Passenger Forms */}
          <div className="lg:col-span-8 space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold text-[#182822]">
                {t(lang, 'passengerDetailsTitle')}
              </h1>
              <p className="text-sm text-[#66736D] mt-1">
                {t(lang, 'passengerDetailsSub')}
              </p>
            </div>

            {errorMsg && <AlertBanner type="error" message={errorMsg} />}

            {passengerEntries.map((entry, idx) => (
              <Card key={entry.seatNumber}>
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#EDF1EE]">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-[#E8F3ED] text-[#004D2C] flex items-center justify-center">
                      <User className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#182822] text-sm">
                        {lang === 'am'
                          ? `ተሳፋሪ ${idx + 1}`
                          : `Traveler ${idx + 1}`}
                      </h3>
                      <p className="text-xs text-[#66736D]">
                        {idx === 0
                          ? lang === 'am'
                            ? 'ዋና ተሳፋሪ (የትኬት መረጃ ተቀባይ)'
                            : 'Primary contact for e-ticket & SMS'
                          : lang === 'am'
                          ? 'ተጨማሪ ተሳፋሪ'
                          : 'Additional passenger'}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#F5C242] text-[#182822] text-xs font-extrabold">
                    {t(lang, 'seatLabel')} #{entry.seatNumber}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                      {t(lang, 'fullName')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={entry.fullName}
                      onChange={(e) => updateEntry(idx, 'fullName', e.target.value)}
                      placeholder="e.g. Kidist Tadesse"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-medium focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                      {t(lang, 'phoneNumber')} *
                    </label>
                    <input
                      type="tel"
                      required
                      value={entry.phone}
                      onChange={(e) => updateEntry(idx, 'phone', e.target.value)}
                      placeholder="+251 911 234 567"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-medium focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                    />
                    <p className="text-[11px] text-[#66736D] mt-1">
                      Accepts +251 9XX / +251 7XX / 09XX
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#66736D] mb-1.5">
                      {t(lang, 'emailOptional')}
                    </label>
                    <input
                      type="email"
                      value={entry.email}
                      onChange={(e) => updateEntry(idx, 'email', e.target.value)}
                      placeholder="traveler@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4DDD8] bg-[#F8FAF9] text-sm font-medium focus:outline-none focus:border-[#006B3C] focus:ring-2 focus:ring-[#006B3C]/20"
                    />
                  </div>
                </div>
              </Card>
            ))}

            <AlertBanner
              type="info"
              message={
                lang === 'am'
                  ? 'እባክዎ በመሳፈር ጊዜ ትክክለኛ የመንግስት መታወቂያ ወይም ፓስፖርት ይያዙ።'
                  : 'Passengers must carry a valid Ethiopian ID card, driver license, or passport at boarding.'
              }
            />
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <Card className="border-t-4 border-t-[#006B3C]">
              <h2 className="text-base font-extrabold text-[#182822] mb-4">
                {t(lang, 'bookingSummary')}
              </h2>
              <div className="flex items-center gap-3 pb-4 border-b border-[#EDF1EE]">
                <CompanyLogoBadge company={comp} size="sm" />
                <div>
                  <p className="font-bold text-sm text-[#182822]">
                    {lang === 'am' ? comp.nameAm : comp.name}
                  </p>
                  <p className="text-xs text-[#66736D]">
                    {getCityName(dep.originCityId, lang)} →{' '}
                    {getCityName(dep.destCityId, lang)}
                  </p>
                </div>
              </div>
              <div className="py-4 space-y-2.5 text-sm border-b border-[#EDF1EE]">
                <div className="flex justify-between">
                  <span className="text-[#66736D]">{t(lang, 'travelDate')}</span>
                  <span className="font-bold">{dep.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#66736D]">{t(lang, 'departureTime')}</span>
                  <span className="font-bold">{dep.departureTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#66736D]">{t(lang, 'selectedSeats')}</span>
                  <span className="font-bold text-[#004D2C]">
                    {selectedSeats.sort((a, b) => a - b).join(', ')}
                  </span>
                </div>
              </div>
              <div className="py-4 flex justify-between items-center">
                <span className="font-extrabold text-[#182822]">
                  {t(lang, 'totalAmount')}
                </span>
                <span className="text-2xl font-extrabold text-[#004D2C]">
                  {formatEtb(totalAmount)}
                </span>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full">
                <ShieldCheck className="h-4 w-4" />
                <span>{t(lang, 'continueToPayment')}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Card>
          </div>
        </form>
      </div>
    </div>
  );
};
