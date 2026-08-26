import React from 'react';
import { useAuth } from '../context/AuthContext.js';
import {
  LayoutDashboard,
  BedDouble,
  CalendarCheck,
  UserCheck,
  LogOut as CheckoutIcon,
  Receipt,
  ConciergeBell,
  Sparkles,
  ClipboardList,
  Wrench,
  MessageSquare,
  BarChart3,
  Users,
  UserPlus,
  Settings,
  History,
  Compass,
  Home,
  ShieldCheck,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onCloseMobile }) => {
  const { user } = useAuth();
  const role = user?.role || 'public';

  const navItemClass = (tabName: string) =>
    `w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide transition-all ${
      activeTab === tabName
        ? 'bg-[#5A5A40] text-[#FEFEFB] shadow-sm font-bold'
        : 'text-[#424B35] hover:bg-[#EAE9E1] hover:text-[#2A321E]'
    }`;

  const sectionLabelClass = 'text-[10px] font-extrabold text-[#7A7D6D] uppercase tracking-widest px-4 mt-5 mb-2';

  const handleSelect = (tab: string) => {
    setActiveTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside
      className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-[#F5F5F0] border-r border-[#D1D1C6] flex flex-col p-4 overflow-y-auto transition-transform duration-300 transform ${
        isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}
    >
      {/* Brand Header */}
      <div className="px-4 py-3 mb-2 flex items-center gap-3 bg-white/60 rounded-2xl border border-[#E5E5DE]">
        <div className="w-8 h-8 rounded-full bg-[#5A5A40] text-white flex items-center justify-center font-serif italic text-base">
          L
        </div>
        <div>
          <div className="font-serif font-bold text-[#424B35] text-sm leading-tight">Oasis Collection</div>
          <div className="text-[9px] font-semibold text-[#7A7D6D] uppercase tracking-wider">
            {role === 'public' ? 'Guest Visitor' : `${role} portal`}
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {/* PUBLIC / GENERAL EXPLORER */}
        <div className={sectionLabelClass}>Explore Hotel</div>
        <button onClick={() => handleSelect('home')} className={navItemClass('home')}>
          <Home className="w-4 h-4 text-[#7A7D6D]" /> Grand Sanctuary
        </button>
        <button onClick={() => handleSelect('rooms-public')} className={navItemClass('rooms-public')}>
          <Compass className="w-4 h-4 text-[#7A7D6D]" /> Suites & Villas
        </button>
        <button onClick={() => handleSelect('book-now')} className={navItemClass('book-now')}>
          <CalendarCheck className="w-4 h-4 text-[#D2691E]" /> Reserve Room
        </button>

        {/* ROLE PORTALS */}
        {user && (
          <>
            <div className={sectionLabelClass}>Operations Hub</div>
            <button onClick={() => handleSelect('dashboard')} className={navItemClass('dashboard')}>
              <LayoutDashboard className="w-4 h-4 text-[#7A7D6D]" /> Executive Dashboard
            </button>
          </>
        )}

        {/* RECEPTIONIST & MANAGER & ADMIN */}
        {['receptionist', 'manager', 'admin'].includes(role) && (
          <>
            <div className={sectionLabelClass}>Front Desk & Billing</div>
            <button onClick={() => handleSelect('checkin')} className={navItemClass('checkin')}>
              <UserCheck className="w-4 h-4 text-[#8FBC8F]" /> Guest Check-In
            </button>
            <button onClick={() => handleSelect('checkout')} className={navItemClass('checkout')}>
              <CheckoutIcon className="w-4 h-4 text-[#D2691E]" /> Check-Out & Billing
            </button>
            <button onClick={() => handleSelect('reservations-manage')} className={navItemClass('reservations-manage')}>
              <CalendarCheck className="w-4 h-4 text-[#7A7D6D]" /> All Reservations
            </button>
            <button onClick={() => handleSelect('invoices')} className={navItemClass('invoices')}>
              <Receipt className="w-4 h-4 text-[#7A7D6D]" /> Invoices & Receipts
            </button>
            <button onClick={() => handleSelect('rooms-manage')} className={navItemClass('rooms-manage')}>
              <BedDouble className="w-4 h-4 text-[#7A7D6D]" /> Rooms & Rates
            </button>
          </>
        )}

        {/* HOUSEKEEPING & MAINTENANCE */}
        {['housekeeping', 'receptionist', 'manager', 'admin'].includes(role) && (
          <>
            <div className={sectionLabelClass}>Housekeeping & Facility</div>
            <button onClick={() => handleSelect('housekeeping-tasks')} className={navItemClass('housekeeping-tasks')}>
              <ClipboardList className="w-4 h-4 text-[#7A7D6D]" /> Cleaning Tasks
            </button>
            <button onClick={() => handleSelect('maintenance')} className={navItemClass('maintenance')}>
              <Wrench className="w-4 h-4 text-[#7A7D6D]" /> Maintenance Logs
            </button>
          </>
        )}

        {/* SERVICES & FEEDBACK */}
        {user && (
          <>
            <div className={sectionLabelClass}>Services & Guest Voice</div>
            <button onClick={() => handleSelect('service-requests')} className={navItemClass('service-requests')}>
              <ConciergeBell className="w-4 h-4 text-[#7A7D6D]" /> Guest Service Requests
            </button>
            <button onClick={() => handleSelect('feedback-manage')} className={navItemClass('feedback-manage')}>
              <MessageSquare className="w-4 h-4 text-[#7A7D6D]" /> Ratings & Reviews
            </button>
          </>
        )}

        {/* MANAGER & ADMIN ONLY */}
        {['manager', 'admin'].includes(role) && (
          <>
            <div className={sectionLabelClass}>Management & Staff</div>
            <button onClick={() => handleSelect('guests-manage')} className={navItemClass('guests-manage')}>
              <Users className="w-4 h-4 text-[#7A7D6D]" /> Guest Directory
            </button>
            <button onClick={() => handleSelect('staff-manage')} className={navItemClass('staff-manage')}>
              <UserPlus className="w-4 h-4 text-[#7A7D6D]" /> Staff Roster
            </button>
            <button onClick={() => handleSelect('analytics')} className={navItemClass('analytics')}>
              <BarChart3 className="w-4 h-4 text-[#7A7D6D]" /> Financial Analytics
            </button>
          </>
        )}

        {/* ADMIN EXCLUSIVES */}
        {role === 'admin' && (
          <>
            <div className={sectionLabelClass}>System Administration</div>
            <button onClick={() => handleSelect('settings')} className={navItemClass('settings')}>
              <Settings className="w-4 h-4 text-[#7A7D6D]" /> Hotel Settings
            </button>
            <button onClick={() => handleSelect('activity-logs')} className={navItemClass('activity-logs')}>
              <History className="w-4 h-4 text-[#7A7D6D]" /> Activity Audit Logs
            </button>
          </>
        )}
      </nav>

      {/* Footer Info Box */}
      <div className="mt-6 p-4 rounded-3xl bg-[#EAE9E1]/80 border border-[#D1D1C6] text-center">
        <p className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">LuxuryStay Hospitality</p>
        <p className="text-[9px] font-serif italic text-[#424B35] mt-0.5">Aptech ADSE eProject Version 2.4</p>
      </div>
    </aside>
  );
};
