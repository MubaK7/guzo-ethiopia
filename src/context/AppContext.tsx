import React, { createContext, useContext, useState } from 'react';
import {
  Booking,
  BusCompany,
  BusVehicle,
  CityInfo,
  CompanyApprovalStatus,
  CompanyPaymentAccount,
  Departure,
  Language,
  PassengerFormEntry,
  PassengerPage,
  PaymentMethodId,
  PayoutRecord,
  PortalType,
  RouteDef,
  SupportTicket,
  UserAccount,
} from '../types';
import {
  CITIES,
  COMMISSION_PER_TICKET_ETB,
  INITIAL_BOOKINGS,
  INITIAL_COMPANIES,
  INITIAL_DEPARTURES,
  INITIAL_PAYOUTS,
  INITIAL_ROUTES,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_USER,
  INITIAL_VEHICLES,
  TODAY_ISO,
  generate50Seats,
} from '../data/mockData';

export interface SearchQuery {
  originCityId: string;
  destCityId: string;
  date: string;
  passengers: number;
}

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  portal: PortalType;
  setPortal: (p: PortalType) => void;
  passengerPage: PassengerPage;
  setPassengerPage: (p: PassengerPage) => void;

  // Search & Booking Flow
  searchQuery: SearchQuery;
  setSearchQuery: React.Dispatch<React.SetStateAction<SearchQuery>>;
  selectedDepartureId: string | null;
  setSelectedDepartureId: (id: string | null) => void;
  selectedSeats: number[];
  setSelectedSeats: React.Dispatch<React.SetStateAction<number[]>>;
  passengerEntries: PassengerFormEntry[];
  setPassengerEntries: React.Dispatch<React.SetStateAction<PassengerFormEntry[]>>;
  activeBookingId: string | null;
  setActiveBookingId: (id: string | null) => void;

  // Domain Data
  cities: CityInfo[];
  companies: BusCompany[];
  vehicles: BusVehicle[];
  routes: RouteDef[];
  departures: Departure[];
  bookings: Booking[];
  payouts: PayoutRecord[];
  supportTickets: SupportTicket[];
  currentUser: UserAccount | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<UserAccount | null>>;
  activeCompanyId: string;
  setActiveCompanyId: (id: string) => void;

  // Actions
  completeOnlineBooking: (paymentMethod: PaymentMethodId) => Booking | null;
  recordStationSale: (
    departureId: string,
    seatNumbers: number[],
    passengerName: string,
    passengerPhone: string
  ) => Booking | null;
  requestCancellation: (bookingId: string) => void;
  registerCompany: (data: Omit<BusCompany, 'id' | 'status' | 'rating' | 'joinedDate'>) => BusCompany;
  updateCompanyStatus: (companyId: string, status: CompanyApprovalStatus) => void;
  updateCompanyPaymentAccounts: (companyId: string, accounts: CompanyPaymentAccount[]) => void;
  addCity: (city: Omit<CityInfo, 'id' | 'popularRoutesCount'>) => CityInfo;
  addVehicle: (vehicle: Omit<BusVehicle, 'id'>) => void;
  addRoute: (route: Omit<RouteDef, 'id'>) => void;
  toggleRouteActive: (routeId: string) => void;
  addDeparture: (dep: Omit<Departure, 'id' | 'seats'>) => void;
  updateDeparture: (depId: string, patch: Partial<Departure>) => void;
  toggleDeparturePublished: (depId: string) => void;
  markPayoutCompleted: (payoutId: string) => void;
  resolveSupportTicket: (ticketId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const getInitialPortalFromUrl = (): PortalType => {
  if (typeof window === 'undefined') return 'passenger';
  const path = window.location.pathname.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  const queryPortal = params.get('portal')?.toLowerCase();
  if (path.startsWith('/company') || queryPortal === 'company') return 'company';
  if (path.startsWith('/admin') || queryPortal === 'admin') return 'admin';
  return 'passenger';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('en');
  const [portal, setPortalState] = useState<PortalType>(getInitialPortalFromUrl);
  const [passengerPage, setPassengerPage] = useState<PassengerPage>('home');

  const setPortal = (nextPortal: PortalType) => {
    setPortalState(nextPortal);
    if (typeof window !== 'undefined') {
      const targetPath =
        nextPortal === 'company'
          ? '/company'
          : nextPortal === 'admin'
          ? '/admin'
          : '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
  };

  React.useEffect(() => {
    const onPopState = () => {
      setPortalState(getInitialPortalFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const [searchQuery, setSearchQuery] = useState<SearchQuery>({
    originCityId: 'addis-ababa',
    destCityId: 'bahir-dar',
    date: TODAY_ISO,
    passengers: 2,
  });

  const [selectedDepartureId, setSelectedDepartureId] = useState<string | null>('dep-1');
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [passengerEntries, setPassengerEntries] = useState<PassengerFormEntry[]>([]);
  const [activeBookingId, setActiveBookingId] = useState<string | null>('bk-101');

  const [cities, setCities] = useState<CityInfo[]>(CITIES);
  const [companies, setCompanies] = useState<BusCompany[]>(INITIAL_COMPANIES);
  const [vehicles, setVehicles] = useState<BusVehicle[]>(INITIAL_VEHICLES);
  const [routes, setRoutes] = useState<RouteDef[]>(INITIAL_ROUTES);
  const [departures, setDepartures] = useState<Departure[]>(INITIAL_DEPARTURES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [payouts, setPayouts] = useState<PayoutRecord[]>(INITIAL_PAYOUTS);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(INITIAL_SUPPORT_TICKETS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(INITIAL_USER);
  const [activeCompanyId, setActiveCompanyId] = useState<string>('abay-bus');

  const completeOnlineBooking = (paymentMethod: PaymentMethodId): Booking | null => {
    const dep = departures.find((d) => d.id === selectedDepartureId);
    if (!dep || selectedSeats.length === 0) return null;

    const ref = `GZ-26-${Math.floor(10000 + Math.random() * 89999)}`;
    const totalAmountEtb = dep.priceEtb * selectedSeats.length;
    const commissionEtb = COMMISSION_PER_TICKET_ETB * selectedSeats.length;
    const companyShareEtb = totalAmountEtb - commissionEtb;

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      reference: ref,
      departureId: dep.id,
      companyId: dep.companyId,
      originCityId: dep.originCityId,
      destCityId: dep.destCityId,
      travelDate: dep.date,
      departureTime: dep.departureTime,
      arrivalTime: dep.arrivalTime,
      departureStationEn: dep.departureStationEn,
      departureStationAm: dep.departureStationAm,
      passengers: passengerEntries.length
        ? passengerEntries
        : selectedSeats.map((s) => ({
            seatNumber: s,
            fullName: currentUser?.fullName || 'Guest Passenger',
            phone: currentUser?.phone || '+251 911 000 000',
            email: currentUser?.email || '',
          })),
      seatNumbers: [...selectedSeats].sort((a, b) => a - b),
      pricePerSeatEtb: dep.priceEtb,
      totalAmountEtb,
      commissionEtb,
      companyShareEtb,
      paymentMethod,
      paymentStatus: 'Paid',
      bookingSource: 'Online',
      ticketStatus: 'Confirmed',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      userId: currentUser?.id,
    };

    // Update 50-seat inventory on departure
    setDepartures((prev) =>
      prev.map((d) => {
        if (d.id !== dep.id) return d;
        return {
          ...d,
          seats: d.seats.map((seat) => {
            if (!selectedSeats.includes(seat.number)) return seat;
            const entry = newBooking.passengers.find((p) => p.seatNumber === seat.number);
            return {
              ...seat,
              status: 'online',
              passengerName: entry?.fullName,
              passengerPhone: entry?.phone,
              bookingRef: ref,
            };
          }),
        };
      })
    );

    setBookings((prev) => [newBooking, ...prev]);
    setActiveBookingId(newBooking.id);
    setSelectedSeats([]);
    return newBooking;
  };

  const recordStationSale = (
    departureId: string,
    seatNumbers: number[],
    passengerName: string,
    passengerPhone: string
  ): Booking | null => {
    const dep = departures.find((d) => d.id === departureId);
    if (!dep || seatNumbers.length === 0) return null;

    // Double-booking prevention check
    const conflict = dep.seats.some(
      (s) => seatNumbers.includes(s.number) && s.status !== 'available'
    );
    if (conflict) return null;

    const ref = `STN-${Math.floor(10000 + Math.random() * 89999)}`;
    const totalAmountEtb = dep.priceEtb * seatNumbers.length;

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      reference: ref,
      departureId: dep.id,
      companyId: dep.companyId,
      originCityId: dep.originCityId,
      destCityId: dep.destCityId,
      travelDate: dep.date,
      departureTime: dep.departureTime,
      arrivalTime: dep.arrivalTime,
      departureStationEn: dep.departureStationEn,
      departureStationAm: dep.departureStationAm,
      passengers: seatNumbers.map((sn) => ({
        seatNumber: sn,
        fullName: passengerName,
        phone: passengerPhone,
        email: '',
      })),
      seatNumbers: [...seatNumbers].sort((a, b) => a - b),
      pricePerSeatEtb: dep.priceEtb,
      totalAmountEtb,
      commissionEtb: 0,
      companyShareEtb: totalAmountEtb,
      paymentMethod: 'cbe',
      paymentStatus: 'Paid',
      bookingSource: 'Station',
      ticketStatus: 'Confirmed',
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };

    setDepartures((prev) =>
      prev.map((d) => {
        if (d.id !== dep.id) return d;
        return {
          ...d,
          seats: d.seats.map((s) =>
            seatNumbers.includes(s.number)
              ? {
                  ...s,
                  status: 'station',
                  passengerName,
                  passengerPhone,
                  bookingRef: ref,
                }
              : s
          ),
        };
      })
    );

    setBookings((prev) => [newBooking, ...prev]);
    return newBooking;
  };

  const requestCancellation = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? { ...b, ticketStatus: 'Refund Requested', paymentStatus: 'Refunded' }
          : b
      )
    );
    // Release seats back to available
    setDepartures((prev) =>
      prev.map((d) => {
        if (d.id !== target.departureId) return d;
        return {
          ...d,
          seats: d.seats.map((s) =>
            target.seatNumbers.includes(s.number)
              ? { number: s.number, status: 'available' }
              : s
          ),
        };
      })
    );
  };

  const registerCompany = (
    data: Omit<BusCompany, 'id' | 'status' | 'rating' | 'joinedDate'>
  ): BusCompany => {
    const created: BusCompany = {
      ...data,
      id: `comp-${Date.now()}`,
      status: 'Pending',
      rating: 5.0,
      joinedDate: new Date().toISOString().slice(0, 10),
    };
    setCompanies((prev) => [created, ...prev]);
    return created;
  };

  const updateCompanyStatus = (companyId: string, status: CompanyApprovalStatus) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, status } : c))
    );
  };

  const updateCompanyPaymentAccounts = (
    companyId: string,
    accounts: CompanyPaymentAccount[]
  ) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === companyId ? { ...c, paymentAccounts: accounts } : c))
    );
  };

  const addCity = (city: Omit<CityInfo, 'id' | 'popularRoutesCount'>): CityInfo => {
    const id = city.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `city-${Date.now()}`;
    const existing = cities.find((c) => c.id === id);
    if (existing) return existing;
    const created: CityInfo = {
      ...city,
      id,
      popularRoutesCount: 1,
    };
    setCities((prev) => [...prev, created]);
    return created;
  };

  const addVehicle = (vehicle: Omit<BusVehicle, 'id'>) => {
    setVehicles((prev) => [{ ...vehicle, id: `bus-${Date.now()}` }, ...prev]);
  };

  const addRoute = (route: Omit<RouteDef, 'id'>) => {
    setRoutes((prev) => [{ ...route, id: `rt-${Date.now()}` }, ...prev]);
  };

  const toggleRouteActive = (routeId: string) => {
    setRoutes((prev) =>
      prev.map((r) => (r.id === routeId ? { ...r, active: !r.active } : r))
    );
  };

  const addDeparture = (dep: Omit<Departure, 'id' | 'seats'>) => {
    const created: Departure = {
      ...dep,
      id: `dep-${Date.now()}`,
      seats: generate50Seats([], [], []),
    };
    setDepartures((prev) => [created, ...prev]);
  };

  const updateDeparture = (depId: string, patch: Partial<Departure>) => {
    setDepartures((prev) =>
      prev.map((d) => (d.id === depId ? { ...d, ...patch } : d))
    );
  };

  const toggleDeparturePublished = (depId: string) => {
    setDepartures((prev) =>
      prev.map((d) => (d.id === depId ? { ...d, published: !d.published } : d))
    );
  };

  const markPayoutCompleted = (payoutId: string) => {
    setPayouts((prev) =>
      prev.map((p) =>
        p.id === payoutId
          ? {
              ...p,
              status: 'Completed',
              paidDate: new Date().toISOString().slice(0, 10),
            }
          : p
      )
    );
  };

  const resolveSupportTicket = (ticketId: string) => {
    setSupportTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status: 'Resolved' } : t))
    );
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        portal,
        setPortal,
        passengerPage,
        setPassengerPage,
        searchQuery,
        setSearchQuery,
        selectedDepartureId,
        setSelectedDepartureId,
        selectedSeats,
        setSelectedSeats,
        passengerEntries,
        setPassengerEntries,
        activeBookingId,
        setActiveBookingId,
        cities,
        companies,
        vehicles,
        routes,
        departures,
        bookings,
        payouts,
        supportTickets,
        currentUser,
        setCurrentUser,
        activeCompanyId,
        setActiveCompanyId,
        completeOnlineBooking,
        recordStationSale,
        requestCancellation,
        registerCompany,
        updateCompanyStatus,
        updateCompanyPaymentAccounts,
        addCity,
        addVehicle,
        addRoute,
        toggleRouteActive,
        addDeparture,
        updateDeparture,
        toggleDeparturePublished,
        markPayoutCompleted,
        resolveSupportTicket,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
