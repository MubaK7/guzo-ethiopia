import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { AppProvider, useApp } from './context/AppContext';
import {
  PassengerFooter,
  PassengerHeader,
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
import { EASE_CORPORATE } from './components/MotionPrimitives';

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
    <MotionConfig reducedMotion="user">
      <div lang={lang} className="min-h-screen flex flex-col bg-[#F4F6F5] text-[#14211C]">
        {portal === 'passenger' && (
          <>
            <PassengerHeader />
            <main className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={passengerPage}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_CORPORATE }}
                >
                  {renderPassengerPage()}
                </motion.div>
              </AnimatePresence>
            </main>
            <PassengerFooter />
          </>
        )}
        {portal === 'company' && <CompanyPortal />}
        {portal === 'admin' && <AdminPortal />}
      </div>
    </MotionConfig>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
