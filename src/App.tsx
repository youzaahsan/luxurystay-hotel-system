import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext.js';
import { SplashScreen } from './components/SplashScreen.js';
import { Header } from './components/Header.js';
import { Sidebar } from './components/Sidebar.js';

// Pages
import { LandingPage } from './pages/LandingPage.js';
import { Dashboard } from './pages/Dashboard.js';
import { BookNowPage } from './pages/BookNowPage.js';
import { CheckInPage } from './pages/CheckInPage.js';
import { CheckOutPage } from './pages/CheckOutPage.js';
import { HousekeepingPage } from './pages/HousekeepingPage.js';
import { MaintenancePage } from './pages/MaintenancePage.js';
import { RoomsManagePage } from './pages/RoomsManagePage.js';
import { ReservationsPage } from './pages/ReservationsPage.js';
import { InvoicesPage } from './pages/InvoicesPage.js';
import { ServiceRequestsPage } from './pages/ServiceRequestsPage.js';
import { FeedbackPage } from './pages/FeedbackPage.js';
import { GuestDirectoryPage } from './pages/GuestDirectoryPage.js';
import { StaffDirectoryPage } from './pages/StaffDirectoryPage.js';
import { AnalyticsPage } from './pages/AnalyticsPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { ActivityLogsPage } from './pages/ActivityLogsPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';

export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <AuthProvider>
      <div className="h-full w-full flex flex-col font-sans bg-[#F5F5F0] text-[#424B35] overflow-hidden select-none">
        {/* 3D Cinematic Intro Splash Screen */}
        {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}

        {/* Header Bar */}
        <Header
          onToggleSidebar={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Main Workspace Layout */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* Sidebar Navigation */}
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isOpen={isMobileSidebarOpen}
            onCloseMobile={() => setIsMobileSidebarOpen(false)}
          />

          {/* Main Content Viewport */}
          <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
              {activeTab === 'home' && <LandingPage setActiveTab={setActiveTab} />}
              {activeTab === 'rooms-public' && <LandingPage setActiveTab={setActiveTab} />}
              {activeTab === 'services-public' && <ServiceRequestsPage />}
              {activeTab === 'book-now' && <BookNowPage setActiveTab={setActiveTab} />}
              {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
              {activeTab === 'checkin' && <CheckInPage />}
              {activeTab === 'checkout' && <CheckOutPage />}
              {activeTab === 'housekeeping-tasks' && <HousekeepingPage />}
              {activeTab === 'maintenance' && <MaintenancePage />}
              {activeTab === 'rooms-manage' && <RoomsManagePage />}
              {activeTab === 'reservations-manage' && <ReservationsPage />}
              {activeTab === 'invoices' && <InvoicesPage />}
              {activeTab === 'service-requests' && <ServiceRequestsPage />}
              {activeTab === 'feedback-manage' && <FeedbackPage />}
              {activeTab === 'guests-manage' && <GuestDirectoryPage />}
              {activeTab === 'staff-manage' && <StaffDirectoryPage />}
              {activeTab === 'analytics' && <AnalyticsPage />}
              {activeTab === 'settings' && <SettingsPage />}
              {activeTab === 'activity-logs' && <ActivityLogsPage />}
              {activeTab === 'login' && <LoginPage setActiveTab={setActiveTab} />}
              {activeTab === 'register' && <RegisterPage setActiveTab={setActiveTab} />}
            </div>
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}

export default App;
