import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Lock,
  Printer,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { formatEtb, getCityName } from '../../data/mockData';
import { t } from '../../i18n';
import { PaymentFlowState, PaymentMethodId } from '../../types';
import {
  AlertBanner,
  BookingStepper,
  BrandLogo,
  Button,
  Card,
  CompanyLogoBadge,
  StatusBadge,
} from '../DesignSystem';
import { PAYMENT_PROVIDERS, PaymentProviderBadge } from '../PaymentLogos';

export const CheckoutPage: React.FC = () => {
  const {
    lang,
    departures,
    companies,
    selectedDepartureId,
    selectedSeats,
    passengerEntries,
    completeOnlineBooking,
    setPassengerPage,
  } = useApp();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('telebirr');
  const [flowState, setFlowState] = useState<PaymentFlowState>('awaiting');
  const [secondsLeft, setSecondsLeft] = useState<number>(600);

  const dep =
    departures.find((d) => d.id === selectedDepartureId) || departures[0];
  const comp = companies.find((c) => c.id === dep.companyId)!;
  const seatCount = Math.max(selectedSeats.length, passengerEntries.length);
  const totalAmount = dep.priceEtb * seatCount;

  useEffect(() => {
    if (flowState !== 'awaiting') return;
    const interval = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setFlowState('expired');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [flowState]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const handlePayNow = () => {
    setFlowState('processing');
    setTimeout(() => {
      const booking = completeOnlineBooking(paymentMethod);
      if (booking) {
        setFlowState('success');
        setTimeout(() => {
          setPassengerPage('confirmation');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 900);
      } else {
        setFlowState('failed');
      }
    }, 1500);
  };

  return (
    <div className="min-h-[80vh]">
      <BookingStepper step={5} lang={lang} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <button
          type="button"
          onClick={() => setPassengerPage('passengers')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#006B3C] hover:text-[#004D2C] mb-5 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'am' ? 'ወደ ተሳፋሪ መረጃ ተመለስ' : 'Back to Passenger Details'}
        </button>

        <div className="mb-6">
          <AlertBanner
            type={flowState === 'expired' ? 'error' : 'warning'}
            title={
              flowState === 'expired'
                ? t(lang, 'paymentExpired')
                : `${t(lang, 'seatHoldBanner')}`
            }
            message={
              flowState === 'expired'
                ? 'Please re-select your seats to continue.'
                : `Time remaining to authorize: ${mm}:${ss}`
            }
            action={
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#182822] text-xs font-extrabold border border-[#E2E8E4]">
                <Clock className="h-3.5 w-3.5 text-[#D62828]" />
                {mm}:{ss}
              </span>
            }
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Payment Methods & Authorization States */}
          <div className="lg:col-span-7 space-y-5">
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#182822]">
                    {t(lang, 'checkoutTitle')}
                  </h1>
                  <p className="text-sm text-[#66736D] mt-0.5">
                    {t(lang, 'checkoutSub')}
                  </p>
                </div>
                <Lock className="h-6 w-6 text-[#006B3C]" />
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-[#66736D] mb-3">
                {t(lang, 'choosePaymentMethod')}
              </p>

              <div className="space-y-3">
                {PAYMENT_PROVIDERS.map((provider) => {
                  const selected = paymentMethod === provider.id;
                  return (
                    <button
                      key={provider.id}
                      type="button"
                      disabled={flowState === 'processing' || flowState === 'success'}
                      onClick={() => setPaymentMethod(provider.id)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-4 cursor-pointer ${
                        selected
                          ? 'border-[#006B3C] bg-[#EEF8F2] shadow-sm'
                          : 'border-[#E2E8E4] bg-white hover:border-[#B7DFCA]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <PaymentProviderBadge id={provider.id} />
                        <div>
                          <p className="font-extrabold text-sm text-[#182822]">
                            {lang === 'am' ? provider.nameAm : provider.name}
                          </p>
                          <p className="text-xs text-[#66736D]">{provider.subtitle}</p>
                        </div>
                      </div>
                      <span
                        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          selected ? 'border-[#006B3C]' : 'border-[#C3CEC8]'
                        }`}
                      >
                        {selected && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#006B3C]" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 p-3.5 rounded-xl bg-[#F8FAF9] border border-[#E2E8E4] flex items-start gap-2.5 text-xs text-[#4E5C55]">
                <ShieldCheck className="h-4 w-4 text-[#006B3C] shrink-0 mt-0.5" />
                <p>
                  {lang === 'am'
                    ? 'ጉዞ የባንክ የይለፍ ቃልዎን ወይም ፒንዎን በፍጹም አይጠይቅም። ክፍያው በቀጥታ በክፍያ አቅራቢው ደህንነቱ የተጠበቀ መድረክ ይፈጸማል።'
                    : 'Security Notice: Guzo never asks for your banking password or PIN. Authorization completes directly through your selected provider’s official app or USSD prompt.'}
                </p>
              </div>
            </Card>

            {/* Interactive Payment State Preview */}
            <Card>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#66736D]">
                  Payment Status
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {(['awaiting', 'processing', 'failed', 'expired'] as PaymentFlowState[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setFlowState(st)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase cursor-pointer ${
                          flowState === st
                            ? 'bg-[#006B3C] text-white'
                            : 'bg-[#EEF2F0] text-[#4E5C55]'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              {flowState === 'awaiting' && (
                <div className="flex items-center gap-3 text-sm text-[#182822]">
                  <Clock className="h-5 w-5 text-[#C89412]" />
                  <span className="font-semibold">{t(lang, 'paymentAwaiting')}</span>
                </div>
              )}
              {flowState === 'processing' && (
                <div className="flex items-center gap-3 text-sm text-[#004D2C]">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="font-semibold">{t(lang, 'paymentProcessing')}</span>
                </div>
              )}
              {flowState === 'success' && (
                <div className="flex items-center gap-3 text-sm text-[#004D2C]">
                  <CheckCircle2 className="h-5 w-5 text-[#006B3C]" />
                  <span className="font-bold">{t(lang, 'paymentSuccess')}</span>
                </div>
              )}
              {flowState === 'failed' && (
                <div className="flex items-center justify-between gap-3 text-sm text-[#9B1C1C]">
                  <span className="flex items-center gap-2 font-semibold">
                    <XCircle className="h-5 w-5" />
                    {t(lang, 'paymentFailed')}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFlowState('awaiting')}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </Button>
                </div>
              )}
              {flowState === 'expired' && (
                <div className="flex items-center justify-between gap-3 text-sm text-[#9B1C1C]">
                  <span className="font-semibold">{t(lang, 'paymentExpired')}</span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setPassengerPage('seats')}
                  >
                    Choose Seats Again
                  </Button>
                </div>
              )}
            </Card>
          </div>

          {/* Right: Journey & Pay Summary */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <Card className="border-t-4 border-t-[#F5C242]">
              <h2 className="text-lg font-extrabold text-[#182822] mb-4">
                {t(lang, 'bookingSummary')}
              </h2>

              <div className="flex items-center gap-3 pb-4 border-b border-[#EDF1EE]">
                <CompanyLogoBadge company={comp} size="md" />
                <div>
                  <p className="font-extrabold text-[#182822]">
                    {lang === 'am' ? comp.nameAm : comp.name}
                  </p>
                  <p className="text-xs text-[#66736D]">
                    {getCityName(dep.originCityId, lang)} →{' '}
                    {getCityName(dep.destCityId, lang)} • {dep.date}
                  </p>
                </div>
              </div>

              <div className="py-4 space-y-2.5 text-sm border-b border-[#EDF1EE]">
                {passengerEntries.map((p) => (
                  <div key={p.seatNumber} className="flex items-center justify-between">
                    <span className="text-[#4E5C55] font-medium">
                      {p.fullName || 'Passenger'}{' '}
                      <span className="text-xs text-[#66736D]">({p.phone})</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#F5C242]/30 text-[#182822] text-xs font-extrabold">
                      #{p.seatNumber}
                    </span>
                  </div>
                ))}
              </div>

              <div className="py-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#66736D]">
                    {seatCount} × {formatEtb(dep.priceEtb)}
                  </span>
                  <span className="font-bold">{formatEtb(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#66736D]">
                  <span>Booking & e-ticket service</span>
                  <span className="font-semibold text-[#006B3C]">Included</span>
                </div>
                <div className="pt-3 border-t-2 border-dashed border-[#E2E8E4] flex items-center justify-between">
                  <span className="text-base font-extrabold text-[#182822]">
                    {t(lang, 'totalAmount')}
                  </span>
                  <span className="text-2xl font-extrabold text-[#004D2C]">
                    {formatEtb(totalAmount)}
                  </span>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                disabled={flowState === 'processing' || flowState === 'expired'}
                onClick={handlePayNow}
                className="w-full"
              >
                {flowState === 'processing' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t(lang, 'paymentProcessing')}</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>
                      {t(lang, 'payNow')} • {formatEtb(totalAmount)}
                    </span>
                  </>
                )}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ConfirmationAndTicketPage: React.FC<{ isTicketView?: boolean }> = ({
  isTicketView = false,
}) => {
  const {
    lang,
    bookings,
    activeBookingId,
    companies,
    setPassengerPage,
  } = useApp();

  const booking =
    bookings.find((b) => b.id === activeBookingId) || bookings[0];
  const comp = companies.find((c) => c.id === booking.companyId)!;

  const handlePrint = () => window.print();

  const handleDownload = () => {
    const summary = [
      `GUZO ETHIOPIA - ELECTRONIC BUS TICKET`,
      `======================================`,
      `Booking Ref: ${booking.reference}`,
      `Company: ${comp.name}`,
      `Route: ${getCityName(booking.originCityId, 'en')} -> ${getCityName(booking.destCityId, 'en')}`,
      `Date: ${booking.travelDate} | Departure: ${booking.departureTime}`,
      `Station: ${booking.departureStationEn}`,
      `Seats: ${booking.seatNumbers.join(', ')}`,
      `Passengers: ${booking.passengers.map((p) => `${p.fullName} (Seat ${p.seatNumber})`).join('; ')}`,
      `Total Paid: ${formatEtb(booking.totalAmountEtb)}`,
      `Status: ${booking.ticketStatus} | Payment: ${booking.paymentStatus}`,
    ].join('\n');
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Guzo-Ticket-${booking.reference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      {!isTicketView && <div className="no-print"><BookingStepper step={6} lang={lang} /></div>}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      {!isTicketView && (
        <div className="no-print text-center mb-8">
          <div className="mx-auto h-16 w-16 rounded-full bg-[#E6F4ED] text-[#006B3C] flex items-center justify-center mb-3 ring-8 ring-[#E6F4ED]/60">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#182822]">
            {t(lang, 'paymentSuccess')}
          </h1>
          <p className="text-sm text-[#66736D] mt-1">
            {lang === 'am'
              ? 'ትኬትዎ ተዘጋጅቷል። በመሳፈር ጊዜ ከታች ያለውን QR ኮድ ያሳዩ።'
              : 'Your seats are confirmed and your electronic bus ticket is ready for boarding.'}
          </p>
        </div>
      )}

      {/* Printable Boarding Pass Style E-Ticket */}
      <div className="print-only-ticket bg-white rounded-3xl border border-[#DCE4DF] shadow-xl overflow-hidden">
        {/* Ticket Header */}
        <div className="bg-gradient-to-r from-[#004D2C] to-[#006B3C] text-white p-6 flex flex-wrap items-center justify-between gap-4">
          <BrandLogo dark lang={lang} />
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#F5C242]">
              {t(lang, 'eticketTitle')}
            </p>
            <p className="text-xl font-black tracking-wider mt-0.5">
              {booking.reference}
            </p>
          </div>
        </div>

        {/* Ticket Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <CompanyLogoBadge company={comp} size="md" />
                <div>
                  <p className="font-extrabold text-[#182822] text-lg">
                    {lang === 'am' ? comp.nameAm : comp.name}
                  </p>
                  <p className="text-xs text-[#66736D]">
                    {lang === 'am'
                      ? booking.departureStationAm
                      : booking.departureStationEn}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={booking.paymentStatus} tone="green" />
                <StatusBadge status={booking.ticketStatus} tone="gold" />
              </div>
            </div>

            {/* Route Strip */}
            <div className="grid grid-cols-3 items-center bg-[#F5F7F6] rounded-2xl p-4 border border-[#E2E8E4]">
              <div>
                <p className="text-[11px] uppercase font-bold text-[#66736D]">
                  {lang === 'am' ? 'መነሻ' : 'FROM'}
                </p>
                <p className="text-lg font-extrabold text-[#182822]">
                  {getCityName(booking.originCityId, lang)}
                </p>
                <p className="text-xs font-bold text-[#006B3C]">
                  {booking.departureTime}
                </p>
              </div>
              <div className="flex flex-col items-center">
                <ArrowRight className="h-5 w-5 text-[#006B3C]" />
                <span className="text-[11px] font-bold text-[#66736D] mt-1">
                  {booking.travelDate}
                </span>
              </div>
              <div className="text-right">
                <p className="text-[11px] uppercase font-bold text-[#66736D]">
                  {lang === 'am' ? 'መድረሻ' : 'TO'}
                </p>
                <p className="text-lg font-extrabold text-[#182822]">
                  {getCityName(booking.destCityId, lang)}
                </p>
                <p className="text-xs font-bold text-[#66736D]">
                  Est. {booking.arrivalTime}
                </p>
              </div>
            </div>

            {/* Passengers & Seats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-[#EDF1EE] p-3">
                <p className="text-[11px] uppercase font-bold text-[#66736D]">
                  {lang === 'am' ? 'ተሳፋሪ(ዎች)' : 'Passenger Name(s)'}
                </p>
                <div className="mt-1 space-y-1">
                  {booking.passengers.map((p) => (
                    <p key={p.seatNumber} className="font-bold text-[#182822]">
                      {p.fullName}{' '}
                      <span className="text-xs font-semibold text-[#006B3C]">
                        (Seat #{p.seatNumber})
                      </span>
                    </p>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[#EDF1EE] p-3 flex flex-col justify-between">
                <div>
                  <p className="text-[11px] uppercase font-bold text-[#66736D]">
                    {t(lang, 'totalAmount')}
                  </p>
                  <p className="text-xl font-extrabold text-[#004D2C] mt-0.5">
                    {formatEtb(booking.totalAmountEtb)}
                  </p>
                </div>
                <div className="mt-2">
                  <PaymentProviderBadge id={booking.paymentMethod} />
                </div>
              </div>
            </div>
          </div>

          {/* QR Code Boarding Stub */}
          <div className="md:col-span-4 md:border-l-2 md:border-dashed md:border-[#D4DDD8] md:pl-6 flex flex-col items-center text-center">
            <div className="p-3 bg-white rounded-2xl border-2 border-[#006B3C]/20 shadow-sm">
              <QRCodeSVG
                value={`GUZO|${booking.reference}|${booking.travelDate}|SEATS:${booking.seatNumbers.join(',')}`}
                size={156}
                fgColor="#004D2C"
              />
            </div>
            <p className="mt-3 text-xs font-extrabold uppercase tracking-widest text-[#004D2C]">
              {lang === 'am' ? 'ለመሳፈር ያሳዩ' : 'Scan to Board'}
            </p>
            <p className="text-[11px] text-[#66736D] mt-1">
              Arrive 30 min prior to departure with valid ID.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {booking.seatNumbers.map((sn) => (
                <span
                  key={sn}
                  className="px-2.5 py-1 rounded-lg bg-[#F5C242] text-[#182822] text-xs font-extrabold"
                >
                  Seat #{sn}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" size="lg" onClick={handleDownload}>
          <Download className="h-4 w-4" />
          {t(lang, 'downloadTicket')}
        </Button>
        <Button variant="outline" size="lg" onClick={handlePrint}>
          <Printer className="h-4 w-4" />
          {t(lang, 'printTicket')}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          onClick={() => setPassengerPage('bookings')}
        >
          {t(lang, 'viewMyBookings')}
        </Button>
      </div>
      </div>
    </div>
  );
};
