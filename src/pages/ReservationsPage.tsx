import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { CalendarCheck, Search, Filter, CheckCircle2, XCircle, Clock } from 'lucide-react';

export const ReservationsPage: React.FC = () => {
  const [reservations, setReservations] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const loadReservations = async () => {
    const res = await fetchApi('/reservations');
    if (res.success && res.reservations) {
      setReservations(res.reservations);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const handleStatusUpdate = async (id: string, status: string) => {
    await fetchApi(`/reservations/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
    loadReservations();
  };

  const filtered = reservations.filter((r) => {
    const matchStatus = !statusFilter || r.status === statusFilter;
    const matchSearch =
      !search ||
      r.reservationId.toLowerCase().includes(search.toLowerCase()) ||
      r.guest?.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Booking Audit</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Reservations Register</h2>
        </div>
        <button onClick={loadReservations} className="px-4 py-2 rounded-full btn-natural-outline text-xs uppercase">
          Refresh
        </button>
      </div>

      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search booking ref or guest..."
          className="w-full sm:w-72 px-4 py-2 rounded-full bg-white border border-[#D1D1C6] text-xs"
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 rounded-full bg-white border border-[#D1D1C6] text-xs font-semibold text-[#424B35]"
        >
          <option value="">All Reservation Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Checked-in">Checked-in</option>
          <option value="Checked-out">Checked-out</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="natural-card p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5DE] text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">
              <th className="py-3 px-4">Ref ID</th>
              <th className="py-3 px-4">Guest</th>
              <th className="py-3 px-4">Room</th>
              <th className="py-3 px-4">Check In & Out</th>
              <th className="py-3 px-4">Nights</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DE] text-xs">
            {filtered.map((res) => (
              <tr key={res._id} className="hover:bg-[#F5F5F0]">
                <td className="py-3.5 px-4 font-mono font-bold text-[#5A5A40]">{res.reservationId}</td>
                <td className="py-3.5 px-4 font-semibold text-[#424B35]">{res.guest?.name || 'Guest'}</td>
                <td className="py-3.5 px-4 font-bold">Room {res.room?.roomNumber}</td>
                <td className="py-3.5 px-4 text-[#7A7D6D]">
                  {new Date(res.checkInDate).toLocaleDateString()} &rarr; {new Date(res.checkOutDate).toLocaleDateString()}
                </td>
                <td className="py-3.5 px-4 font-semibold">{res.numberOfNights}</td>
                <td className="py-3.5 px-4 font-bold text-[#424B35]">${res.totalAmount}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      res.status === 'Confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : res.status === 'Checked-in'
                        ? 'bg-[#5A5A40] text-white'
                        : res.status === 'Checked-out'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {res.status}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  {res.status === 'Pending' && (
                    <button
                      onClick={() => handleStatusUpdate(res._id, 'Confirmed')}
                      className="px-3 py-1 rounded-full bg-emerald-700 text-white font-bold text-[10px] uppercase"
                    >
                      Confirm
                    </button>
                  )}
                  {['Pending', 'Confirmed'].includes(res.status) && (
                    <button
                      onClick={() => handleStatusUpdate(res._id, 'Cancelled')}
                      className="ml-1 px-3 py-1 rounded-full bg-red-100 text-red-700 font-bold text-[10px] uppercase"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
