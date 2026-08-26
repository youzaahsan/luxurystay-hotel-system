import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import {
  UserCheck,
  Search,
  CheckCircle2,
  AlertCircle,
  BedDouble,
  Clock,
  Calendar,
  Sparkles,
} from 'lucide-react';

export const CheckInPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [reservations, setReservations] = useState<any[]>([]);
  const [selectedRes, setSelectedRes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadConfirmedReservations = async () => {
    setLoading(true);
    const res = await fetchApi('/reservations');
    if (res.success && res.reservations) {
      // Filter for Confirmed or Pending reservations ready for checkin
      const ready = res.reservations.filter((r: any) => ['Confirmed', 'Pending'].includes(r.status));
      setReservations(ready);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadConfirmedReservations();
  }, []);

  const handleCheckInSubmit = async (resId: string) => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    const res = await fetchApi('/checkin', {
      method: 'POST',
      body: JSON.stringify({ reservationId: resId }),
    });

    setLoading(false);

    if (res.success) {
      setSuccessMsg(res.message || 'Check-in completed successfully!');
      setSelectedRes(null);
      loadConfirmedReservations();
    } else {
      setErrorMsg(res.message || 'Check-in failed');
    }
  };

  const filteredReservations = reservations.filter(
    (r) =>
      r.reservationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.guest?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.room?.roomNumber.includes(searchQuery)
  );

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Front Desk Workflow</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Guest Check-In Portal</h2>
        </div>
        <button
          onClick={loadConfirmedReservations}
          className="px-4 py-2 rounded-full btn-natural-outline text-xs uppercase"
        >
          Refresh List
        </button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-4 top-3.5 text-[#7A7D6D]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by Reservation ID (e.g. RES-884210), Guest Name or Room Number..."
          className="w-full pl-11 pr-4 py-3 rounded-full bg-white border border-[#D1D1C6] text-xs font-medium text-[#424B35] focus:outline-hidden focus:border-[#5A5A40] shadow-xs"
        />
      </div>

      {/* Confirmed Reservations Grid */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#424B35]">
          Pending Arrivals ({filteredReservations.length})
        </h3>

        {filteredReservations.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E5DE] space-y-2">
            <UserCheck className="w-12 h-12 text-[#7A7D6D] mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-bold text-[#424B35]">No Ready Arrivals Found</h4>
            <p className="text-xs text-[#7A7D6D]">All scheduled guests have been checked in or no active bookings match search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredReservations.map((res) => (
              <div key={res._id} className="natural-card p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start border-b border-[#E5E5DE] pb-3">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#5A5A40]">{res.reservationId}</span>
                      <h4 className="font-serif text-lg font-bold text-[#424B35]">{res.guest?.name || 'Guest'}</h4>
                    </div>
                    <span className="bg-[#5A5A40] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase">
                      Room {res.room?.roomNumber || 'N/A'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-[#7A7D6D]">
                    <div>
                      <span className="block text-[10px] font-bold uppercase">Check-In</span>
                      <span className="font-semibold text-[#424B35]">{new Date(res.checkInDate).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase">Check-Out</span>
                      <span className="font-semibold text-[#424B35]">{new Date(res.checkOutDate).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase">Total Bill</span>
                      <span className="font-bold text-[#424B35]">${res.totalAmount}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase">Room Status</span>
                      <span className={`font-semibold ${res.room?.status === 'Maintenance' ? 'text-red-600' : 'text-emerald-700'}`}>
                        {res.room?.status || 'Available'}
                      </span>
                    </div>
                  </div>

                  {res.specialRequests && (
                    <div className="p-2.5 bg-[#F5F5F0] rounded-xl text-[11px] italic text-[#424B35]">
                      &ldquo;{res.specialRequests}&rdquo;
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleCheckInSubmit(res.reservationId)}
                  disabled={loading || res.room?.status === 'Maintenance'}
                  className={`w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 ${
                    res.room?.status === 'Maintenance'
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'btn-natural-primary'
                  }`}
                >
                  <UserCheck className="w-4 h-4" />
                  {res.room?.status === 'Maintenance' ? 'Blocked (Room Maintenance)' : 'Complete Check-In'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
