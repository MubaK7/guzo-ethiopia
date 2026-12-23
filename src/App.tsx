import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import {
  PassengerFooter,
  PassengerHeader,
  PortalTopSwitcher,
} from './components/passenger/PassengerHeaderFooter';
import { Homepage } from './components/passenger/Homepage';
import { SearchResultsPage } from './components/passenger/SearchResultsPage';
import { SeatSelectionPage } from './components/passenger/SeatSelectionPage';
import { PassengerDetailsPage } from './components/passenger/PassengerDetailsPage';
import {
  CheckoutPage,
  ConfirmationAndTicketPage,
} from './components/passenger/CheckoutAndTicket';
import {
  AccountPage,
  AuthPage,
  CompanyRegisterPage,
  InfoDirectoryPage,
  MyBookingsPage,
} from './components/passenger/AccountAndPages';
import { CompanyPortal } from './components/company/CompanyPortal';
import { AdminPortal } from './components/admin/AdminPortal';

const AppShell: React.FC = () => {
  const { portal, passengerPage, lang } = useApp();

  const renderPassengerPage = () => {
    switch (passengerPage) {
      case 'home':
        return <Homepage />;
      case 'search':
        return <SearchResultsPage />;
      case 'seats':
        return <SeatSelectionPage />;
      case 'passengers':
        return <PassengerDetailsPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'confirmation':
        return <ConfirmationAndTicketPage />;
      case 'ticket':
        return <ConfirmationAndTicketPage isTicketView />;
      case 'auth':
        return <AuthPage />;
      case 'account':
        return <AccountPage />;
      case 'bookings':
        return <MyBookingsPage />;
      case 'company-register':
        return <CompanyRegisterPage />;
      case 'companies':
        return <InfoDirectoryPage kind="companies" />;
      case 'about':
        return <InfoDirectoryPage kind="about" />;
      case 'support':
        return <InfoDirectoryPage kind="support" />;
      default:
        return <Homepage />;
    }
  };

  return (
    <div lang={lang} className="min-h-screen flex flex-col bg-[#F5F7F6] text-[#182822]">
      <PortalTopSwitcher />
      {portal === 'passenger' && (
        <>
          <PassengerHeader />
          <main className="flex-1">{renderPassengerPage()}</main>
          <PassengerFooter />
        </>
      )}
      {portal === 'company' && <CompanyPortal />}
      {portal === 'admin' && <AdminPortal />}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
