import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  Bus,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Grid,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  Plus,
  Search,
  Settings,
  Ticket,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CITIES,
  COMMISSION_PER_TICKET_ETB,
  TODAY_ISO,
  formatEtb,
  getCityName,
} from '../../data/mockData';
import { BusCategory, CompanyTab, SeatRecord } from '../../types';
import {
  AlertBanner,
  BrandLogo,
  Button,
  Card,
  CompanyLogoBadge,
  KpiCard,
  MiniBarChart,
  StatusBadge,
} from '../DesignSystem';
import { SeatMap50 } from '../SeatMap50';

const SIDEBAR_ITEMS: { id: CompanyTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'profile', label: 'Company Profile', icon: <Building2 className="h-4 w-4" /> },
  { id: 'fleet', label: 'Fleet Management', icon: <Bus className="h-4 w-4" /> },
  { id: 'routes', label: 'Routes', icon: <MapIcon className="h-4 w-4" /> },
  { id: 'departures', label: 'Departure Schedules', icon: <CalendarClock className="h-4 w-4" /> },
  { id: 'seats', label: 'Seat Management', icon: <Grid className="h-4 w-4" /> },
  { id: 'bookings', label: 'Bookings', icon: <Ticket className="h-4 w-4" /> },
  { id: 'station-sales', label: 'Station Ticket Sales', icon: <Plus className="h-4 w-4" /> },
  { id: 'payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'commissions', label: 'Commissions', icon: <DollarSign className="h-4 w-4" /> },
  { id: 'payouts', label: 'Payouts', icon: <Wallet className="h-4 w-4" /> },
  { id: 'reports', label: 'Reports', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export const CompanyPortal: React.FC = () => {
  const {
    lang,
    setLang,
    companies,
    activeCompanyId,
    setActiveCompanyId,
    vehicles,
    routes,
    departures,
    bookings,
    payouts,
    addVehicle,
    addRoute,
    toggleRouteActive,
    addDeparture,
    toggleDeparturePublished,
    recordStationSale,
  } = useApp();

  const [tab, setTab] = useState<CompanyTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const company =
    companies.find((c) => c.id === activeCompanyId) || companies[0];
  const compVehicles = vehicles.filter((v) => v.companyId === company.id);
  const compRoutes = routes.filter((r) => r.companyId === company.id);
  const compDepartures = departures.filter((d) => d.companyId === company.id);
  const compBookings = bookings.filter((b) => b.companyId === company.id);
  const compPayouts = payouts.filter((p) => p.companyId === company.id);

  // Seat management / Station sales state
  const [managedDepId, setManagedDepId] = useState<string>(
    compDepartures[0]?.id || departures[0]?.id
  );
  const managedDep =
    departures.find((d) => d.id === managedDepId) || compDepartures[0] || departures[0];
  const [selectedStationSeats, setSelectedStationSeats] = useState<number[]>([]);
  const [stationPassengerName, setStationPassengerName] = useState('');
  const [stationPassengerPhone, setStationPassengerPhone] = useState('+251 911 ');
  const [stationFeedback, setStationFeedback] = useState<string | null>(null);
  const [inspectedSeat, setInspectedSeat] = useState<SeatRecord | null>(null);

  // Booking search
  const [bookingSearch, setBookingSearch] = useState('');

  // Fleet form
  const [newPlate, setNewPlate] = useState('');
  const [newFleetCode, setNewFleetCode] = useState('');
  const [newModel, setNewModel] = useState('Yutong ZK6122H9 Executive');
  const [newCat, setNewCat] = useState<BusCategory>('VIP Executive');

  // Route form
  const [rtOrigin, setRtOrigin] = useState('addis-ababa');
  const [rtDest, setRtDest] = useState('bahir-dar');
  const [rtStation, setRtStation] = useState('Lamberet Terminal Gate 4');
  const [rtHours, setRtHours] = useState(9.5);

  // Departure form
  const [depDate, setDepDate] = useState(TODAY_ISO);
  const [depTime, setDepTime] = useState('06:30');
  const [depPrice, setDepPrice] = useState(1400);

  // Metrics
  const metrics = useMemo(() => {
    const onlineBookings = compBookings.filter((b) => b.bookingSource === 'Online');
    const onlineTicketCount = onlineBookings.reduce(
      (sum, b) => sum + b.seatNumbers.length,
      0
    );
    const totalRevenue = compBookings.reduce((sum, b) => sum + b.totalAmountEtb, 0);
    const commissionTotal = onlineTicketCount * COMMISSION_PER_TICKET_ETB;
    const availSeats = compDepartures.reduce(
      (sum, d) => sum + d.seats.filter((s) => s.status === 'available').length,
      0
    );
    const pendingPayout = compPayouts
      .filter((p) => p.status !== 'Completed')
      .reduce((sum, p) => sum + p.netPayableEtb, 0);

    return {
      todayBookings: compBookings.length,
      todaySales: totalRevenue,
      upcomingDepartures: compDepartures.length,
      availSeats,
      totalRevenue,
      onlineTicketCount,
      commissionTotal,
      pendingPayout,
    };
  }, [compBookings, compDepartures, compPayouts]);

  const handleSeatManageClick = (seat: SeatRecord) => {
    setInspectedSeat(seat);
    if (seat.status === 'available') {
      setSelectedStationSeats((prev) =>
        prev.includes(seat.number)
          ? prev.filter((n) => n !== seat.number)
          : [...prev, seat.number].sort((a, b) => a - b)
      );
    }
  };

  const handleRecordStationSale = (e: React.FormEvent) => {
    e.preventDefault();
    if (!managedDep || selectedStationSeats.length === 0) return;
    const created = recordStationSale(
      managedDep.id,
      selectedStationSeats,
      stationPassengerName,
      stationPassengerPhone
    );
    if (created) {
      setStationFeedback(
        `Recorded physical station sale ${created.reference} for seat(s) #${selectedStationSeats.join(', ')}. Live online inventory updated immediately.`
      );
      setSelectedStationSeats([]);
      setStationPassengerName('');
    }
  };

  const filteredBookings = compBookings.filter((b) => {
    const q = bookingSearch.toLowerCase();
    return (
      !q ||
      b.reference.toLowerCase().includes(q) ||
      b.passengers.some((p) => p.fullName.toLowerCase().includes(q))
    );
  });

  const renderContent = () => {
    if (tab === 'dashboard') {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Today's Bookings"
              value={String(metrics.todayBookings)}
              sub={`${metrics.onlineTicketCount} confirmed online seats`}
              icon={<Ticket className="h-5 w-5" />}
            />
            <KpiCard
              label="Today's Sales"
              value={formatEtb(metrics.todaySales)}
              sub="Online + station ticket sales"
              icon={<DollarSign className="h-5 w-5" />}
              accent="gold"
            />
            <KpiCard
              label="Upcoming Departures"
              value={String(metrics.upcomingDepartures)}
              sub={`${metrics.availSeats} open seats across fleet`}
              icon={<CalendarClock className="h-5 w-5" />}
            />
            <KpiCard
              label="Platform Commission"
              value={formatEtb(metrics.commissionTotal)}
              sub={`Fixed ${COMMISSION_PER_TICKET_ETB} ETB / online ticket`}
              icon={<Wallet className="h-5 w-5" />}
              accent="red"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <MiniBarChart
                title="Weekly Ticket Sales (ETB)"
                subtitle="Combined online and physical station sales"
                unit="ETB"
                data={[
                  { label: 'Mon', value: 64000 },
                  { label: 'Tue', value: 52000 },
                  { label: 'Wed', value: 78500 },
                  { label: 'Thu', value: 91200 },
                  { label: 'Fri', value: 118000 },
                  { label: 'Sat', value: 128500 },
                  { label: 'Sun', value: 98400 },
                ]}
              />
            </div>
            <div className="lg:col-span-5">
              <Card className="h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#182822] mb-1">
                    Commission & Payout Snapshot
                  </h3>
                  <p className="text-xs text-[#66736D] mb-4">
                    Guzo retains a flat 50 ETB per confirmed online passenger ticket.
                  </p>
                  <div className="space-y-3 text-sm bg-[#F8FAF9] rounded-xl p-4 border border-[#E2E8E4]">
                    <div className="flex justify-between">
                      <span className="text-[#66736D]">Example (1 Ticket @ 1,000 ETB)</span>
                      <span className="font-bold text-[#004D2C]">Share: 950 ETB</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#66736D]">Platform Commission</span>
                      <span className="font-bold text-[#D62828]">50 ETB</span>
                    </div>
                    <div className="pt-2 border-t border-[#E2E8E4] flex justify-between">
                      <span className="font-semibold">Pending Payout Balance</span>
                      <span className="font-extrabold text-[#004D2C]">
                        {formatEtb(metrics.pendingPayout || 123900)}
                      </span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4 w-full"
                  onClick={() => setTab('commissions')}
                >
                  Open Commission & Payout Report
                </Button>
              </Card>
            </div>
          </div>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-[#182822]">Recent Bookings</h3>
              <Button variant="ghost" size="sm" onClick={() => setTab('bookings')}>
                View All
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs uppercase text-[#66736D] border-b border-[#EDF1EE]">
                    <th className="pb-2.5 pr-4">Ref</th>
                    <th className="pb-2.5 pr-4">Passenger</th>
                    <th className="pb-2.5 pr-4">Route</th>
                    <th className="pb-2.5 pr-4">Seats</th>
                    <th className="pb-2.5 pr-4">Source</th>
                    <th className="pb-2.5 pr-4">Amount</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1EE]">
                  {compBookings.slice(0, 5).map((b) => (
                    <tr key={b.id} className="hover:bg-[#F8FAF9]">
                      <td className="py-3 pr-4 font-bold text-[#004D2C]">{b.reference}</td>
                      <td className="py-3 pr-4 font-medium">{b.passengers[0]?.fullName}</td>
                      <td className="py-3 pr-4">
                        {getCityName(b.originCityId, lang)} → {getCityName(b.destCityId, lang)}
                      </td>
                      <td className="py-3 pr-4 font-semibold">{b.seatNumbers.join(', ')}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={b.bookingSource}
                          tone={b.bookingSource === 'Online' ? 'blue' : 'gray'}
                        />
                      </td>
                      <td className="py-3 pr-4 font-bold">{formatEtb(b.totalAmountEtb)}</td>
                      <td className="py-3">
                        <StatusBadge status={b.ticketStatus} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      );
    }

    if (tab === 'fleet') {
      return (
        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-extrabold text-[#182822] mb-4">
              Register New 50-Seat Coach
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPlate || !newFleetCode) return;
                addVehicle({
                  companyId: company.id,
                  plateNumber: newPlate,
                  fleetCode: newFleetCode,
                  model: newModel,
                  category: newCat,
                  totalSeats: 50,
                  status: 'Active',
                  amenities: ['AC', 'USB Charging', 'GPS Tracked'],
                });
                setNewPlate('');
                setNewFleetCode('');
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Plate Number
                </label>
                <input
                  required
                  value={newPlate}
                  onChange={(e) => setNewPlate(e.target.value)}
                  placeholder="ET-3-B99201"
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Bus Identifier
                </label>
                <input
                  required
                  value={newFleetCode}
                  onChange={(e) => setNewFleetCode(e.target.value)}
                  placeholder="ABY-VIP-09"
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">Model</label>
                <input
                  value={newModel}
                  onChange={(e) => setNewModel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Category
                </label>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as BusCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                >
                  <option>VIP Executive</option>
                  <option>Luxury Coach</option>
                  <option>Standard Express</option>
                </select>
              </div>
              <Button type="submit" variant="primary">
                <Plus className="h-4 w-4" /> Add Bus
              </Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {compVehicles.map((v) => (
              <Card key={v.id} className="flex flex-col justify-between gap-3">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-bold text-[#006B3C]">{v.fleetCode}</p>
                    <h3 className="font-extrabold text-[#182822] text-base">{v.model}</h3>
                    <p className="text-xs text-[#66736D]">
                      Plate: <strong>{v.plateNumber}</strong> • {v.totalSeats} seats
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#EDF1EE]">
                  <StatusBadge status={v.category} tone="gold" />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setTab('seats')}
                  >
                    View 50-Seat Layout
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      );
    }

    if (tab === 'routes') {
      return (
        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-extrabold text-[#182822] mb-4">Create New Route</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addRoute({
                  companyId: company.id,
                  originCityId: rtOrigin,
                  destCityId: rtDest,
                  departureStationEn: rtStation,
                  departureStationAm: rtStation,
                  arrivalStationEn: `${getCityName(rtDest, 'en')} Central Terminal`,
                  arrivalStationAm: `${getCityName(rtDest, 'am')} ዋና ተርሚናል`,
                  estimatedDurationHours: rtHours,
                  distanceKm: Math.round(rtHours * 60),
                  active: true,
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Departure City
                </label>
                <select
                  value={rtOrigin}
                  onChange={(e) => setRtOrigin(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Destination City
                </label>
                <select
                  value={rtDest}
                  onChange={(e) => setRtDest(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Departure Station
                </label>
                <input
                  value={rtStation}
                  onChange={(e) => setRtStation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Est. Hours
                </label>
                <input
                  type="number"
                  step={0.5}
                  value={rtHours}
                  onChange={(e) => setRtHours(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <Button type="submit">Add Route</Button>
            </form>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-[#182822] mb-4">Company Routes</h3>
            <div className="space-y-3">
              {compRoutes.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAF9] border border-[#EDF1EE]"
                >
                  <div>
                    <p className="font-extrabold text-[#182822]">
                      {getCityName(r.originCityId, lang)} →{' '}
                      {getCityName(r.destCityId, lang)}
                    </p>
                    <p className="text-xs text-[#66736D]">
                      {r.departureStationEn} • ~{r.estimatedDurationHours} hrs ({r.distanceKm} km)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={r.active ? 'Active' : 'Inactive'} />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleRouteActive(r.id)}
                    >
                      {r.active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      );
    }

    if (tab === 'departures') {
      return (
        <div className="space-y-6">
          <Card>
            <h2 className="text-lg font-extrabold text-[#182822] mb-4">
              Schedule & Publish Departure
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const rt = compRoutes[0] || routes[0];
                const bus = compVehicles[0] || vehicles[0];
                addDeparture({
                  companyId: company.id,
                  routeId: rt.id,
                  busId: bus.id,
                  originCityId: rt.originCityId,
                  destCityId: rt.destCityId,
                  date: depDate,
                  departureTime: depTime,
                  arrivalTime: '16:00',
                  durationTextEn: `${rt.estimatedDurationHours}h`,
                  durationTextAm: `${rt.estimatedDurationHours} ሰዓት`,
                  departureStationEn: rt.departureStationEn,
                  departureStationAm: rt.departureStationAm,
                  priceEtb: depPrice,
                  category: bus.category,
                  amenities: bus.amenities,
                  published: true,
                });
              }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">Date</label>
                <input
                  type="date"
                  value={depDate}
                  onChange={(e) => setDepDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Departure Time
                </label>
                <input
                  type="time"
                  value={depTime}
                  onChange={(e) => setDepTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#66736D] block mb-1">
                  Ticket Price (ETB)
                </label>
                <input
                  type="number"
                  value={depPrice}
                  onChange={(e) => setDepPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                />
              </div>
              <Button type="submit">Publish Departure</Button>
            </form>
          </Card>

          <div className="space-y-3">
            {compDepartures.map((d) => {
              const avail = d.seats.filter((s) => s.status === 'available').length;
              return (
                <Card
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-extrabold text-[#182822]">
                      {getCityName(d.originCityId, lang)} →{' '}
                      {getCityName(d.destCityId, lang)} • {d.date} ({d.departureTime})
                    </p>
                    <p className="text-xs text-[#66736D]">
                      {d.category} • {avail} / 50 seats open •{' '}
                      <strong className="text-[#004D2C]">{formatEtb(d.priceEtb)}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={d.published ? 'Published' : 'Draft'} />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setManagedDepId(d.id);
                        setTab('seats');
                      }}
                    >
                      Manage 50 Seats
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleDeparturePublished(d.id)}
                    >
                      {d.published ? 'Unpublish' : 'Publish'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      );
    }

    if (tab === 'seats' || tab === 'station-sales') {
      return (
        <div className="space-y-5">
          {stationFeedback && (
            <AlertBanner
              type="success"
              message={stationFeedback}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setStationFeedback(null)}
                >
                  Dismiss
                </Button>
              }
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7">
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#182822]">
                      Unified 50-Seat Inventory
                    </h2>
                    <p className="text-xs text-[#66736D]">
                      Online and physical station bookings share one real-time seat map to prevent double-selling.
                    </p>
                  </div>
                  <select
                    value={managedDep?.id}
                    onChange={(e) => {
                      setManagedDepId(e.target.value);
                      setSelectedStationSeats([]);
                    }}
                    className="px-3 py-2 rounded-xl border border-[#D4DDD8] text-xs font-bold"
                  >
                    {departures.map((d) => (
                      <option key={d.id} value={d.id}>
                        {getCityName(d.originCityId, 'en')} →{' '}
                        {getCityName(d.destCityId, 'en')} ({d.departureTime})
                      </option>
                    ))}
                  </select>
                </div>

                {managedDep && (
                  <SeatMap50
                    seats={managedDep.seats}
                    selectedSeats={selectedStationSeats}
                    onSeatClick={handleSeatManageClick}
                    mode="company"
                    lang={lang}
                  />
                )}
              </Card>
            </div>

            <div className="lg:col-span-5 space-y-4">
              {/* Record Physical Station Sale */}
              <Card className="border-t-4 border-t-[#006B3C]">
                <h3 className="text-base font-extrabold text-[#182822] mb-1">
                  Record Station Ticket Sale
                </h3>
                <p className="text-xs text-[#66736D] mb-4">
                  Click any green available seat on the map to assign a walk-in passenger.
                </p>

                <form onSubmit={handleRecordStationSale} className="space-y-3">
                  <div className="p-3 rounded-xl bg-[#F8FAF9] border border-[#EDF1EE] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#66736D]">Selected Seats:</span>
                    <span className="font-extrabold text-[#004D2C]">
                      {selectedStationSeats.length
                        ? selectedStationSeats.map((s) => `#${s}`).join(', ')
                        : 'Click available seat'}
                    </span>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#66736D] block mb-1">
                      Walk-in Passenger Name *
                    </label>
                    <input
                      required
                      value={stationPassengerName}
                      onChange={(e) => setStationPassengerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-[#66736D] block mb-1">
                      Phone Number *
                    </label>
                    <input
                      required
                      value={stationPassengerPhone}
                      onChange={(e) => setStationPassengerPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={selectedStationSeats.length === 0}
                    className="w-full"
                  >
                    Lock Seat & Record Sale ({formatEtb(managedDep.priceEtb * selectedStationSeats.length)})
                  </Button>
                </form>
              </Card>

              {/* Inspected Seat Details */}
              {inspectedSeat && (
                <Card>
                  <p className="text-xs font-bold uppercase text-[#66736D] mb-2">
                    Seat #{inspectedSeat.number} Inspection
                  </p>
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#66736D]">Status</span>
                      <StatusBadge status={inspectedSeat.status} />
                    </div>
                    {inspectedSeat.passengerName && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-[#66736D]">Passenger</span>
                          <span className="font-bold">{inspectedSeat.passengerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#66736D]">Reference</span>
                          <span className="font-bold text-[#004D2C]">
                            {inspectedSeat.bookingRef}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </Card>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (tab === 'bookings') {
      return (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="text-lg font-extrabold text-[#182822]">Booking Manifest</h2>
            <div className="relative">
              <Search className="h-4 w-4 text-[#66736D] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
                placeholder="Search ref or passenger..."
                className="pl-9 pr-3 py-2 rounded-xl border border-[#D4DDD8] text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-xs uppercase text-[#66736D] border-b border-[#EDF1EE]">
                  <th className="pb-2.5 pr-4">Ref</th>
                  <th className="pb-2.5 pr-4">Passenger</th>
                  <th className="pb-2.5 pr-4">Route</th>
                  <th className="pb-2.5 pr-4">Date</th>
                  <th className="pb-2.5 pr-4">Seat(s)</th>
                  <th className="pb-2.5 pr-4">Amount</th>
                  <th className="pb-2.5 pr-4">Payment</th>
                  <th className="pb-2.5 pr-4">Source</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1EE]">
                {filteredBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-bold text-[#004D2C]">{b.reference}</td>
                    <td className="py-3 pr-4">{b.passengers[0]?.fullName}</td>
                    <td className="py-3 pr-4">
                      {getCityName(b.originCityId, lang)} → {getCityName(b.destCityId, lang)}
                    </td>
                    <td className="py-3 pr-4">{b.travelDate}</td>
                    <td className="py-3 pr-4 font-semibold">{b.seatNumbers.join(', ')}</td>
                    <td className="py-3 pr-4 font-bold">{formatEtb(b.totalAmountEtb)}</td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge
                        status={b.bookingSource}
                        tone={b.bookingSource === 'Online' ? 'blue' : 'gray'}
                      />
                    </td>
                    <td className="py-3">
                      <StatusBadge status={b.ticketStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      );
    }

    if (tab === 'commissions' || tab === 'payouts' || tab === 'payments' || tab === 'reports') {
      return (
        <div className="space-y-6">
          {/* Exact Commission Rule Explanation Card */}
          <Card className="bg-gradient-to-r from-[#004D2C] to-[#006B3C] text-white border-0">
            <h2 className="text-xl font-extrabold">
              Fixed Commission Model: 50 ETB per Confirmed Online Ticket
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1">
              Physical station sales carry 0 ETB commission. Online ticket payouts deduct exactly 50 ETB per seat.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-xs font-bold text-[#F5C242]">Example: 1 Ticket @ 1,000 ETB</p>
                <p className="text-sm mt-1">
                  Gross: 1,000 ETB • Commission: <strong>50 ETB</strong> • Company Share:{' '}
                  <strong>950 ETB</strong>
                </p>
              </div>
              <div className="bg-white/10 rounded-xl p-4">
                <p className="text-xs font-bold text-[#F5C242]">Example: 4 Tickets @ 1,000 ETB</p>
                <p className="text-sm mt-1">
                  Gross: 4,000 ETB • Commission: <strong>200 ETB</strong> • Company Share:{' '}
                  <strong>3,800 ETB</strong>
                </p>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="text-base font-extrabold text-[#182822] mb-4">
              Payout History & Statements
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs uppercase text-[#66736D] border-b border-[#EDF1EE]">
                    <th className="pb-2.5 pr-4">Period</th>
                    <th className="pb-2.5 pr-4">Online Tickets</th>
                    <th className="pb-2.5 pr-4">Gross Sales</th>
                    <th className="pb-2.5 pr-4">Commission (50 ETB)</th>
                    <th className="pb-2.5 pr-4">Refund Adj.</th>
                    <th className="pb-2.5 pr-4">Net Payable</th>
                    <th className="pb-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1EE]">
                  {compPayouts.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4 font-semibold">{p.periodLabel}</td>
                      <td className="py-3 pr-4 font-bold">{p.confirmedOnlineTickets}</td>
                      <td className="py-3 pr-4">{formatEtb(p.grossSalesEtb)}</td>
                      <td className="py-3 pr-4 font-bold text-[#D62828]">
                        −{formatEtb(p.commissionEtb)}
                      </td>
                      <td className="py-3 pr-4 text-[#66736D]">
                        −{formatEtb(p.refundAdjustmentsEtb)}
                      </td>
                      <td className="py-3 pr-4 font-extrabold text-[#004D2C]">
                        {formatEtb(p.netPayableEtb)}
                      </td>
                      <td className="py-3">
                        <StatusBadge status={p.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      );
    }

    return (
      <Card>
        <div className="flex items-center gap-4 mb-5">
          <CompanyLogoBadge company={company} size="lg" />
          <div>
            <h2 className="text-xl font-extrabold text-[#182822]">{company.name}</h2>
            <p className="text-sm text-[#66736D]">
              {company.registrationNumber} • TIN: {company.tinNumber}
            </p>
            <div className="mt-1">
              <StatusBadge status={company.status} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3 rounded-xl bg-[#F8FAF9]">
            <p className="text-xs font-bold text-[#66736D]">Contact Person</p>
            <p className="font-semibold">{company.contactPerson}</p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAF9]">
            <p className="text-xs font-bold text-[#66736D]">Phone & Email</p>
            <p className="font-semibold">
              {company.phone} • {company.email}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-[#F8FAF9] sm:col-span-2">
            <p className="text-xs font-bold text-[#66736D]">Head Office</p>
            <p className="font-semibold">{company.officeAddress}</p>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-[#EDF1EE] space-y-2">
          <p className="text-xs font-bold uppercase text-[#66736D]">Verified Documents</p>
          {company.documents.map((doc) => (
            <div key={doc.name} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#006B3C]" />
                {doc.name}
              </span>
              <StatusBadge status={doc.verified ? 'Verified' : 'Pending'} />
            </div>
          ))}
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-[calc(100vh-40px)] flex bg-[#F5F7F6]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#003820] text-white transform transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <BrandLogo dark compact lang={lang} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5C242] mb-1">
            Active Operator
          </p>
          <select
            value={activeCompanyId}
            onChange={(e) => setActiveCompanyId(e.target.value)}
            className="w-full bg-white/10 border border-white/20 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id} className="text-[#182822]">
                {c.name} ({c.status})
              </option>
            ))}
          </select>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#F5C242] text-[#182822] font-bold'
                  : 'text-emerald-100 hover:bg-white/10'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E2E8E4] px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#D4DDD8]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#182822] leading-tight">
                {company.name} — Management Portal
              </h1>
              <p className="text-xs text-[#66736D]">
                {SIDEBAR_ITEMS.find((x) => x.id === tab)?.label}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center bg-[#F5F7F6] border border-[#E2E8E4] rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  lang === 'en' ? 'bg-[#006B3C] text-white' : 'text-[#66736D] hover:text-[#182822]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  lang === 'am' ? 'bg-[#006B3C] text-white' : 'text-[#66736D] hover:text-[#182822]'
                }`}
              >
                አማ
              </button>
            </div>
            <StatusBadge status={company.status} />
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto">{renderContent()}</main>
      </div>
    </div>
  );
};
