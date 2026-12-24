export type Language = 'en' | 'am';

export type PortalType = 'passenger' | 'company' | 'admin';

export type PassengerPage =
  | 'home'
  | 'search'
  | 'seats'
  | 'passengers'
  | 'checkout'
  | 'confirmation'
  | 'ticket'
  | 'auth'
  | 'account'
  | 'bookings'
  | 'company-register'
  | 'companies'
  | 'about'
  | 'support';

export type CompanyTab =
  | 'dashboard'
  | 'profile'
  | 'fleet'
  | 'routes'
  | 'departures'
  | 'seats'
  | 'bookings'
  | 'station-sales'
  | 'payments'
  | 'commissions'
  | 'payouts'
  | 'reports'
  | 'settings';

export type AdminTab =
  | 'overview'
  | 'companies'
  | 'approvals'
  | 'users'
  | 'routes'
  | 'departures'
  | 'bookings'
  | 'payments'
  | 'commissions'
  | 'payouts'
  | 'reports'
  | 'support'
  | 'settings';

export type BusCategory = 'VIP Executive' | 'Luxury Coach' | 'Standard Express';

export type CompanyApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended';

export type SeatState = 'available' | 'online' | 'station' | 'held' | 'cancelled';

export type PaymentMethodId = 'telebirr' | 'cbe' | 'abyssinia' | 'awash' | 'dashen';

export type PaymentFlowState =
  | 'awaiting'
  | 'processing'
  | 'success'
  | 'failed'
  | 'expired';

export type TicketStatus = 'Confirmed' | 'Cancelled' | 'Refund Requested' | 'Boarded';

export interface CityInfo {
  id: string;
  nameEn: string;
  nameAm: string;
  regionEn: string;
  regionAm: string;
  stationEn: string;
  stationAm: string;
  image?: string;
  taglineEn: string;
  taglineAm: string;
  popularRoutesCount: number;
}

export interface CompanyPaymentAccount {
  provider: PaymentMethodId;
  accountName: string;
  accountNumber: string;
  enabled: boolean;
}

export interface BusCompany {
  id: string;
  name: string;
  nameAm: string;
  code: string;
  taglineEn: string;
  taglineAm: string;
  accentColor: string;
  secondaryColor: string;
  status: CompanyApprovalStatus;
  registrationNumber: string;
  tinNumber: string;
  contactPerson: string;
  phone: string;
  email: string;
  officeAddress: string;
  rating: number;
  routesCovered: string[];
  documents: { name: string; verified: boolean; uploadedAt: string }[];
  paymentAccounts?: CompanyPaymentAccount[];
  joinedDate: string;
}

export interface BusVehicle {
  id: string;
  companyId: string;
  plateNumber: string;
  fleetCode: string;
  model: string;
  category: BusCategory;
  totalSeats: 50;
  status: 'Active' | 'In Maintenance' | 'Standby';
  amenities: string[];
}

export interface RouteDef {
  id: string;
  companyId: string;
  originCityId: string;
  destCityId: string;
  departureStationEn: string;
  departureStationAm: string;
  arrivalStationEn: string;
  arrivalStationAm: string;
  estimatedDurationHours: number;
  distanceKm: number;
  active: boolean;
}

export interface SeatRecord {
  number: number; // 1..50
  status: SeatState;
  passengerName?: string;
  passengerPhone?: string;
  bookingRef?: string;
  holdExpiresAt?: string;
}

export interface Departure {
  id: string;
  companyId: string;
  routeId: string;
  busId: string;
  originCityId: string;
  destCityId: string;
  date: string; // YYYY-MM-DD
  boardingTime?: string; // e.g. '05:00'
  departureTime: string; // e.g. '05:30'
  arrivalTime: string; // e.g. '15:00'
  durationTextEn: string;
  durationTextAm: string;
  departureStationEn: string;
  departureStationAm: string;
  baseFareEtb?: number; // Company share before 50 ETB Guzo commission
  priceEtb: number; // Passenger ticket price = baseFareEtb + 50 ETB commission
  category: BusCategory;
  amenities: string[];
  published: boolean;
  seats: SeatRecord[]; // length 50
}

export interface PassengerFormEntry {
  seatNumber: number;
  fullName: string;
  phone: string;
  email: string;
}

export interface Booking {
  id: string;
  reference: string;
  departureId: string;
  companyId: string;
  originCityId: string;
  destCityId: string;
  travelDate: string;
  departureTime: string;
  arrivalTime: string;
  departureStationEn: string;
  departureStationAm: string;
  passengers: PassengerFormEntry[];
  seatNumbers: number[];
  pricePerSeatEtb: number;
  totalAmountEtb: number;
  commissionEtb: number; // 50 ETB * seatNumbers.length for online bookings
  companyShareEtb: number;
  paymentMethod: PaymentMethodId;
  paymentStatus: 'Paid' | 'Pending' | 'Failed' | 'Refunded';
  bookingSource: 'Online' | 'Station';
  ticketStatus: TicketStatus;
  createdAt: string;
  userId?: string;
}

export interface PayoutRecord {
  id: string;
  companyId: string;
  periodLabel: string;
  grossSalesEtb: number;
  confirmedOnlineTickets: number;
  commissionEtb: number;
  refundAdjustmentsEtb: number;
  netPayableEtb: number;
  status: 'Completed' | 'Pending' | 'Processing';
  paidDate?: string;
  reference: string;
}

export interface SupportTicket {
  id: string;
  userName: string;
  phone: string;
  bookingRef?: string;
  subject: string;
  status: 'Open' | 'Resolved' | 'Escalated';
  createdAt: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  preferredLanguage: Language;
  joinedAt: string;
  totalTrips: number;
}
