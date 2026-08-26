import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { ConciergeBell, Plus, CheckCircle2 } from 'lucide-react';

export const ServiceRequestsPage: React.FC = () => {
  const [services, setServices] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);

  const [selectedService, setSelectedService] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const loadData = async () => {
    const [sRes, reqRes, rRes] = await Promise.all([
      fetchApi('/services'),
      fetchApi('/service-requests'),
      fetchApi('/rooms'),
    ]);
    if (sRes.success) setServices(sRes.services);
    if (reqRes.success) setRequests(reqRes.requests);
    if (rRes.success) setRooms(rRes.rooms);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !selectedRoom) return;

    await fetchApi('/service-requests', {
      method: 'POST',
      body: JSON.stringify({
        serviceId: selectedService,
        roomId: selectedRoom,
        quantity,
        notes,
      }),
    });

    setShowModal(false);
    loadData();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">In-Room Amenities</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Guest Service Requests</h2>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-full btn-natural-primary text-xs uppercase flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Request Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {requests.map((req) => (
          <div key={req._id} className="natural-card p-6 space-y-3">
            <div className="flex justify-between items-start border-b border-[#E5E5DE] pb-2">
              <h4 className="font-serif text-lg font-bold text-[#424B35]">{req.service?.name}</h4>
              <span className="bg-[#EAE9E1] text-[#424B35] px-3 py-1 rounded-full text-[10px] font-bold uppercase">
                ${req.totalPrice}
              </span>
            </div>
            <p className="text-xs text-[#7A7D6D]">
              Room {req.room?.roomNumber} • Qty: {req.quantity}
            </p>
            {req.notes && <p className="text-xs italic text-[#424B35]">&ldquo;{req.notes}&rdquo;</p>}
            <div className="text-[10px] text-[#7A7D6D]">Requested: {new Date(req.createdAt).toLocaleString()}</div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleRequest}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D1D1C6] shadow-2xl space-y-4"
          >
            <div className="border-b border-[#E5E5DE] pb-3 flex justify-between items-center">
              <h3 className="font-serif text-2xl font-bold text-[#424B35]">Order In-Room Service</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-[#7A7D6D] font-bold text-sm">
                ✕
              </button>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Select Experience / Service</label>
              <select
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-semibold"
                required
              >
                <option value="">-- Choose Service --</option>
                {services.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} (${s.price})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Select Room</label>
              <select
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-semibold"
                required
              >
                <option value="">-- Choose Room --</option>
                {rooms.map((r) => (
                  <option key={r._id} value={r._id}>
                    Room {r.roomNumber}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Quantity</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min="1"
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-1/2 py-2.5 rounded-full btn-natural-outline text-xs uppercase"
              >
                Cancel
              </button>
              <button type="submit" className="w-1/2 py-2.5 rounded-full btn-natural-primary text-xs uppercase">
                Submit Order
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
