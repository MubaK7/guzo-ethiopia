import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  DollarSign,
  HelpCircle,
  LayoutDashboard,
  Map as MapIcon,
  Menu,
  Settings,
  Ticket,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CITIES,
  COMMISSION_PER_TICKET_ETB,
  formatEtb,
  getCityName,
} from '../../data/mockData';
import { AdminTab } from '../../types';
import {
  BrandLogo,
  Button,
  Card,
  CompanyLogoBadge,
  KpiCard,
  MiniBarChart,
  StatusBadge,
} from '../DesignSystem';

const ADMIN_ITEMS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'companies', label: 'Bus Companies', icon: <Building2 className="h-4 w-4" /> },
  { id: 'approvals', label: 'Company Approvals', icon: <ClipboardCheck className="h-4 w-4" /> },
  { id: 'users', label: 'Users', icon: <Users className="h-4 w-4" /> },
  { id: 'routes', label: 'Cities & Routes', icon: <MapIcon className="h-4 w-4" /> },
  { id: 'departures', label: 'Departures', icon: <CalendarClock className="h-4 w-4" /> },
  { id: 'bookings', label: 'Bookings', icon: <Ticket className="h-4 w-4" /> },
  { id: 'payments', label: 'Payments', icon: <CreditCard className="h-4 w-4" /> },
  { id: 'commissions', label: 'Commissions', icon: <DollarSign className="h-4 w-4" /> },
  { id: 'payouts', label: 'Payouts', icon: <Wallet className="h-4 w-4" /> },
  { id: 'reports', label: 'Reports', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'support', label: 'Support', icon: <HelpCircle className="h-4 w-4" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export const AdminPortal: React.FC = () => {
  const {
    lang,
    setLang,
    companies,
    updateCompanyStatus,
    departures,
    bookings,
    payouts,
    markPayoutCompleted,
    supportTickets,
    resolveSupportTicket,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const stats = useMemo(() => {
    const confirmedOnlineTickets =
      bookings
        .filter((b) => b.bookingSource === 'Online' && b.ticketStatus !== 'Cancelled')
        .reduce((s, b) => s + b.seatNumbers.length, 0) + 790;
    const totalSales =
      payouts.reduce((s, p) => s + p.grossSalesEtb, 0) +
      bookings.reduce((s, b) => s + b.totalAmountEtb, 0);
    const commissionRevenue = confirmedOnlineTickets * COMMISSION_PER_TICKET_ETB;
    const pendingApprovals = companies.filter((c) => c.status === 'Pending').length;
    const pendingPayouts = payouts
      .filter((p) => p.status !== 'Completed')
      .reduce((s, p) => s + p.netPayableEtb, 0);
    const completedPayouts = payouts
      .filter((p) => p.status === 'Completed')
      .reduce((s, p) => s + p.netPayableEtb, 0);

    return {
      confirmedOnlineTickets,
      totalPassengers: confirmedOnlineTickets + 412,
      activeCompanies: companies.filter((c) => c.status === 'Approved').length,
      totalSales,
      commissionRevenue,
      pendingApprovals,
      pendingPayouts,
      completedPayouts,
    };
  }, [companies, bookings, payouts]);

  const renderContent = () => {
    if (tab === 'overview' || tab === 'reports') {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Total Confirmed Tickets"
              value={stats.confirmedOnlineTickets.toLocaleString()}
              sub={`${stats.totalPassengers.toLocaleString()} total passengers`}
              icon={<Ticket className="h-5 w-5" />}
            />
            <KpiCard
              label="Active Bus Companies"
              value={String(stats.activeCompanies)}
              sub={`${stats.pendingApprovals} pending approval`}
              icon={<Building2 className="h-5 w-5" />}
            />
            <KpiCard
              label="Gross Ticket Sales"
              value={formatEtb(stats.totalSales)}
              sub="All verified operators"
              icon={<DollarSign className="h-5 w-5" />}
              accent="gold"
            />
            <KpiCard
              label="Commission Revenue"
              value={formatEtb(stats.commissionRevenue)}
              sub={`Fixed ${COMMISSION_PER_TICKET_ETB} ETB / online ticket`}
              icon={<Wallet className="h-5 w-5" />}
              accent="green"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <MiniBarChart
                title="Monthly Online Bookings & Growth"
                subtitle="Across all approved Ethiopian coach operators"
                unit="tickets"
                data={[
                  { label: 'Jul', value: 1840 },
                  { label: 'Aug', value: 2120 },
                  { label: 'Sep', value: 2650 },
                  { label: 'Oct', value: 2940 },
                  { label: 'Nov', value: 3280 },
                  { label: 'Dec', value: 4120 },
                ]}
              />
            </div>

            <div className="lg:col-span-5">
              <Card className="h-full">
                <h3 className="text-base font-bold text-[#182822] mb-1">
                  Payment Method Distribution
                </h3>
                <p className="text-xs text-[#66736D] mb-4">Share of confirmed online transactions</p>
                <div className="space-y-3">
                  {[
                    { name: 'Telebirr', pct: 54, color: 'bg-[#009FE3]' },
                    { name: 'CBE (Commercial Bank of Ethiopia)', pct: 28, color: 'bg-[#5B1A69]' },
                    { name: 'Awash Bank', pct: 8, color: 'bg-[#004A8F]' },
                    { name: 'Bank of Abyssinia', pct: 6, color: 'bg-[#C58B17]' },
                    { name: 'Dashen Bank', pct: 4, color: 'bg-[#1B365D]' },
                  ].map((item) => (
                    <div key={item.name}>
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span>{item.name}</span>
                        <span>{item.pct}%</span>
                      </div>
                      <div className="h-2.5 bg-[#EDF2EF] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-base font-bold text-[#182822] mb-3">Popular Routes</h3>
              <div className="space-y-2.5 text-sm">
                {[
                  { route: 'Addis Ababa ↔ Bahir Dar', share: '94% occupancy', count: '1,420 tickets' },
                  { route: 'Addis Ababa ↔ Hawassa', share: '89% occupancy', count: '1,180 tickets' },
                  { route: 'Addis Ababa ↔ Gondar', share: '86% occupancy', count: '920 tickets' },
                  { route: 'Addis Ababa ↔ Dire Dawa', share: '82% occupancy', count: '790 tickets' },
                ].map((r) => (
                  <div
                    key={r.route}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F8FAF9]"
                  >
                    <span className="font-bold text-[#182822]">{r.route}</span>
                    <div className="text-right">
                      <p className="text-xs font-bold text-[#004D2C]">{r.count}</p>
                      <p className="text-[11px] text-[#66736D]">{r.share}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <h3 className="text-base font-bold text-[#182822] mb-3">Top Bus Companies</h3>
              <div className="space-y-2.5">
                {companies
                  .filter((c) => c.status === 'Approved')
                  .slice(0, 4)
                  .map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#F8FAF9]"
                    >
                      <div className="flex items-center gap-3">
                        <CompanyLogoBadge company={c} size="sm" />
                        <div>
                          <p className="font-bold text-sm">{c.name}</p>
                          <p className="text-xs text-[#66736D]">
                            {c.routesCovered.join(', ')}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={`★ ${c.rating}`} tone="gold" />
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </div>
      );
    }

    if (tab === 'approvals' || tab === 'companies') {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#182822]">
              {tab === 'approvals' ? 'Company Registration Approvals' : 'All Bus Companies'}
            </h2>
            <StatusBadge
              status={`${stats.pendingApprovals} Pending`}
              tone={stats.pendingApprovals > 0 ? 'gold' : 'green'}
            />
          </div>

          {companies.map((c) => (
            <Card key={c.id}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <CompanyLogoBadge company={c} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-[#182822]">{c.name}</h3>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-[#66736D] mt-0.5">
                      Reg: {c.registrationNumber} • TIN: {c.tinNumber} • Contact:{' '}
                      {c.contactPerson} ({c.phone})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {c.documents.map((doc) => (
                        <span
                          key={doc.name}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F5F7F6] text-[11px] font-medium"
                        >
                          <CheckCircle2
                            className={`h-3 w-3 ${
                              doc.verified ? 'text-[#006B3C]' : 'text-[#C89412]'
                            }`}
                          />
                          {doc.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {c.status !== 'Approved' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => updateCompanyStatus(c.id, 'Approved')}
                    >
                      Approve
                    </Button>
                  )}
                  {c.status === 'Pending' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => updateCompanyStatus(c.id, 'Rejected')}
                    >
                      Reject
                    </Button>
                  )}
                  {c.status === 'Approved' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => updateCompanyStatus(c.id, 'Suspended')}
                    >
                      Suspend
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      );
    }

    if (tab === 'commissions' || tab === 'payouts' || tab === 'payments') {
      return (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Gross Transaction Value"
              value={formatEtb(stats.totalSales)}
              icon={<DollarSign className="h-5 w-5" />}
            />
            <KpiCard
              label="Commission Earned (50 ETB)"
              value={formatEtb(stats.commissionRevenue)}
              sub="Fixed per confirmed online ticket"
              icon={<Wallet className="h-5 w-5" />}
              accent="gold"
            />
            <KpiCard
              label="Completed Payouts"
              value={formatEtb(stats.completedPayouts)}
              icon={<CheckCircle2 className="h-5 w-5" />}
            />
            <KpiCard
              label="Pending Payouts"
              value={formatEtb(stats.pendingPayouts)}
              icon={<CreditCard className="h-5 w-5" />}
              accent="red"
            />
          </div>

          <Card>
            <h3 className="text-base font-extrabold text-[#182822] mb-4">
              Company Balances & Payout Reconciliation
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="text-xs uppercase text-[#66736D] border-b border-[#EDF1EE]">
                    <th className="pb-2.5 pr-4">Company</th>
                    <th className="pb-2.5 pr-4">Period</th>
                    <th className="pb-2.5 pr-4">Online Tickets</th>
                    <th className="pb-2.5 pr-4">Gross</th>
                    <th className="pb-2.5 pr-4">Commission</th>
                    <th className="pb-2.5 pr-4">Net Payable</th>
                    <th className="pb-2.5 pr-4">Status</th>
                    <th className="pb-2.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF1EE]">
                  {payouts.map((p) => {
                    const comp = companies.find((c) => c.id === p.companyId);
                    return (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-bold">{comp?.name || p.companyId}</td>
                        <td className="py-3 pr-4">{p.periodLabel}</td>
                        <td className="py-3 pr-4 font-semibold">{p.confirmedOnlineTickets}</td>
                        <td className="py-3 pr-4">{formatEtb(p.grossSalesEtb)}</td>
                        <td className="py-3 pr-4 font-bold text-[#004D2C]">
                          {formatEtb(p.commissionEtb)}
                        </td>
                        <td className="py-3 pr-4 font-extrabold">
                          {formatEtb(p.netPayableEtb)}
                        </td>
                        <td className="py-3 pr-4">
                          <StatusBadge status={p.status} />
                        </td>
                        <td className="py-3">
                          {p.status !== 'Completed' ? (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => markPayoutCompleted(p.id)}
                            >
                              Mark Paid
                            </Button>
                          ) : (
                            <span className="text-xs text-[#66736D]">{p.paidDate}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      );
    }

    if (tab === 'routes') {
      return (
        <Card>
          <h2 className="text-lg font-extrabold text-[#182822] mb-4">
            Supported Ethiopian Cities & Hubs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CITIES.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl bg-[#F8FAF9] border border-[#E2E8E4]"
              >
                <p className="font-extrabold text-[#182822]">
                  {c.nameEn} <span className="text-[#006B3C]">({c.nameAm})</span>
                </p>
                <p className="text-xs text-[#66736D] mt-0.5">{c.regionEn}</p>
                <p className="text-xs font-semibold mt-2">{c.stationEn}</p>
              </div>
            ))}
          </div>
        </Card>
      );
    }

    if (tab === 'support') {
      return (
        <Card>
          <h2 className="text-lg font-extrabold text-[#182822] mb-4">Support Queue</h2>
          <div className="space-y-3">
            {supportTickets.map((st) => (
              <div
                key={st.id}
                className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAF9] border border-[#EDF1EE]"
              >
                <div>
                  <p className="font-bold text-sm text-[#182822]">{st.subject}</p>
                  <p className="text-xs text-[#66736D]">
                    {st.userName} ({st.phone}) • Ref: {st.bookingRef} • {st.createdAt}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={st.status} />
                  {st.status !== 'Resolved' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => resolveSupportTicket(st.id)}
                    >
                      Mark Resolved
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    }

    return (
      <Card>
        <h2 className="text-lg font-extrabold text-[#182822] mb-4">
          {ADMIN_ITEMS.find((x) => x.id === tab)?.label}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs uppercase text-[#66736D] border-b border-[#EDF1EE]">
                <th className="pb-2 pr-4">Ref</th>
                <th className="pb-2 pr-4">Route</th>
                <th className="pb-2 pr-4">Company</th>
                <th className="pb-2 pr-4">Seats</th>
                <th className="pb-2 pr-4">Amount</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1EE]">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-bold text-[#004D2C]">{b.reference}</td>
                  <td className="py-3 pr-4">
                    {getCityName(b.originCityId, lang)} → {getCityName(b.destCityId, lang)}
                  </td>
                  <td className="py-3 pr-4">
                    {companies.find((c) => c.id === b.companyId)?.name}
                  </td>
                  <td className="py-3 pr-4">{b.seatNumbers.join(', ')}</td>
                  <td className="py-3 pr-4 font-bold">{formatEtb(b.totalAmountEtb)}</td>
                  <td className="py-3">
                    <StatusBadge status={b.ticketStatus} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[#66736D] mt-4">
          Total live departures monitored: {departures.length}
        </p>
      </Card>
    );
  };

  return (
    <div className="min-h-[calc(100vh-40px)] flex bg-[#F5F7F6]">
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-[#182822] text-white transform transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <BrandLogo dark compact lang={lang} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {ADMIN_ITEMS.map((item) => (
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
                  : 'text-emerald-100/90 hover:bg-white/10'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-[#E2E8E4] px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#D4DDD8]"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-extrabold text-[#182822]">
                Guzo Platform Owner — Admin Console
              </h1>
              <p className="text-xs text-[#66736D]">
                {ADMIN_ITEMS.find((x) => x.id === tab)?.label}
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
            <StatusBadge status="50 ETB / Ticket Fee Active" tone="gold" />
          </div>
        </header>

        <main className="p-4 sm:p-6 max-w-7xl w-full mx-auto">{renderContent()}</main>
      </div>
    </div>
  );
};
