import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { fetchApi } from '../api/client.js';
import {
  Bell,
  User as UserIcon,
  LogOut,
  Sparkles,
  ShieldAlert,
  Calendar,
  Layers,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
  Hotel,
} from 'lucide-react';

interface HeaderProps {
  onToggleSidebar?: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar, activeTab, setActiveTab }) => {
  const { user, logout, login } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const fetchNotifications = async () => {
    if (!user) return;
    const res = await fetchApi('/notifications');
    if (res.success && res.notifications) {
      setNotifications(res.notifications);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 12000);
    return () => clearInterval(interval);
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = async (id: string) => {
    await fetchApi(`/notifications/${id}/read`, { method: 'PUT' });
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleDemoSwitch = async (email: string) => {
    await login(email, 'password123');
    setShowDemoAccounts(false);
  };

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-6 py-4 bg-white/70 backdrop-blur-md border-b border-[#D1D1C6] shadow-xs">
      {/* Left: Mobile Toggle & Title */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="md:hidden p-2 text-[#424B35] hover:bg-[#EAE9E1] rounded-full transition-colors"
          title="Toggle Navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#5A5A40] flex items-center justify-center text-white shadow-xs">
            <Hotel className="w-5 h-5 text-[#FEFEFB]" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-semibold text-[#424B35] tracking-tight leading-tight">
              LuxuryStay Hospitality
            </h1>
            <p className="text-[10px] font-semibold text-[#7A7D6D] uppercase tracking-widest hidden sm:block">
              Beverly Hills Sanctuary
            </p>
          </div>
        </div>
      </div>

      {/* Center: Navigation Shortcuts for Desktop */}
      <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold uppercase tracking-wider text-[#424B35]">
        <button
          onClick={() => setActiveTab('rooms-public')}
          className={`pb-1 border-b-2 transition-all ${
            activeTab === 'rooms-public' ? 'border-[#5A5A40] text-[#424B35]' : 'border-transparent text-[#7A7D6D] hover:text-[#424B35]'
          }`}
        >
          Collection
        </button>
        <button
          onClick={() => setActiveTab('book-now')}
          className={`pb-1 border-b-2 transition-all ${
            activeTab === 'book-now' ? 'border-[#5A5A40] text-[#424B35]' : 'border-transparent text-[#7A7D6D] hover:text-[#424B35]'
          }`}
        >
          Reserve Room
        </button>
        <button
          onClick={() => setActiveTab('services-public')}
          className={`pb-1 border-b-2 transition-all ${
            activeTab === 'services-public' ? 'border-[#5A5A40] text-[#424B35]' : 'border-transparent text-[#7A7D6D] hover:text-[#424B35]'
          }`}
        >
          Experiences
        </button>
      </nav>

      {/* Right: Actions, Demo Switcher, Notifications, Profile */}
      <div className="flex items-center gap-3">
        {/* Quick Demo Switcher Button */}
        <div className="relative">
          <button
            onClick={() => setShowDemoAccounts(!showDemoAccounts)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#EAE9E1] text-[#424B35] hover:bg-[#D1D1C6] border border-[#D1D1C6] transition-all"
            title="Switch Demo Role"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#D2691E]" />
            <span className="hidden sm:inline">Role:</span>
            <span className="capitalize">{user?.role || 'Guest'}</span>
          </button>

          {showDemoAccounts && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#D1D1C6] p-3 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider mb-2 px-2">
                Quick Demo Accounts
              </div>
              <div className="space-y-1">
                {[
                  { role: 'admin', email: 'admin@luxurystay.com', name: 'Eleanor (Admin)' },
                  { role: 'manager', email: 'manager@luxurystay.com', name: 'Arthur (Manager)' },
                  { role: 'receptionist', email: 'receptionist@luxurystay.com', name: 'Sophia (Receptionist)' },
                  { role: 'housekeeping', email: 'housekeeping@luxurystay.com', name: 'Marcus (Housekeeping)' },
                  { role: 'guest', email: 'guest@luxurystay.com', name: 'Victoria (Guest)' },
                ].map((demo) => (
                  <button
                    key={demo.role}
                    onClick={() => handleDemoSwitch(demo.email)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                      user?.role === demo.role ? 'bg-[#5A5A40] text-white font-medium' : 'hover:bg-[#F5F5F0] text-[#424B35]'
                    }`}
                  >
                    <span>{demo.name}</span>
                    <span className="text-[10px] opacity-75 uppercase">{demo.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Notifications Bell */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2.5 rounded-full text-[#424B35] hover:bg-[#EAE9E1] transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#D2691E] text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Drawer Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-[#D1D1C6] p-4 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-[#E5E5DE] mb-3">
                  <h3 className="font-serif text-lg font-semibold text-[#424B35]">Notifications</h3>
                  <span className="text-[11px] font-bold text-[#7A7D6D] bg-[#F5F5F0] px-2.5 py-0.5 rounded-full">
                    {unreadCount} Unread
                  </span>
                </div>

                <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6 text-xs text-[#7A7D6D]">No notifications yet</div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        onClick={() => markAsRead(notif._id)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                          notif.isRead
                            ? 'bg-[#F5F5F0]/50 border-transparent text-[#7A7D6D]'
                            : 'bg-white border-[#D1D1C6] shadow-xs text-[#424B35]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="text-xs font-bold font-serif">{notif.title}</span>
                          {!notif.isRead && <span className="w-2 h-2 rounded-full bg-[#D2691E] shrink-0" />}
                        </div>
                        <p className="text-xs text-[#7A7D6D] leading-relaxed mb-1">{notif.message}</p>
                        <span className="text-[9px] text-[#7A7D6D] font-mono">
                          {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* User Account / Login */}
        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 pl-3 rounded-full bg-[#5A5A40] text-[#FEFEFB] hover:bg-[#424B35] transition-all shadow-xs"
            >
              <span className="text-xs font-medium max-w-[100px] truncate hidden sm:inline">{user.name}</span>
              <div className="w-7 h-7 rounded-full bg-[#C2B280] text-[#424B35] font-serif font-bold text-xs flex items-center justify-center uppercase">
                {user.name.charAt(0)}
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#D1D1C6] p-2 z-50">
                <div className="px-3 py-2 border-b border-[#E5E5DE] mb-1">
                  <p className="text-xs font-bold text-[#424B35] truncate">{user.name}</p>
                  <p className="text-[10px] text-[#7A7D6D] truncate">{user.email}</p>
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#5A5A40] bg-[#EAE9E1] px-2 py-0.5 rounded-full inline-block mt-1">
                    {user.role}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setActiveTab('profile');
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#424B35] hover:bg-[#F5F5F0] rounded-xl flex items-center gap-2"
                >
                  <UserIcon className="w-4 h-4 text-[#7A7D6D]" /> Profile & Preferences
                </button>

                <button
                  onClick={() => {
                    logout();
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 text-xs text-[#D2691E] hover:bg-red-50 rounded-xl flex items-center gap-2 font-medium"
                >
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button
            onClick={() => setActiveTab('login')}
            className="px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#5A5A40] text-[#FEFEFB] hover:bg-[#424B35] transition-all shadow-xs"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
};
