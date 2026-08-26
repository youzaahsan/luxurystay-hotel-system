import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { BedDouble, Plus, Search, Filter, Edit, CheckCircle2 } from 'lucide-react';

export const RoomsManagePage: React.FC = () => {
  const [rooms, setRooms] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);

  // Form
  const [roomNumber, setRoomNumber] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [floor, setFloor] = useState(1);
  const [pricePerNight, setPricePerNight] = useState(200);
  const [status, setStatus] = useState('Available');

  const loadRooms = async () => {
    setLoading(true);
    const query = new URLSearchParams({
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(search ? { search } : {}),
    });
    const [rRes, tRes] = await Promise.all([
      fetchApi(`/rooms?${query.toString()}`),
      fetchApi('/room-types'),
    ]);

    if (rRes.success && rRes.rooms) setRooms(rRes.rooms);
    if (tRes.success && tRes.roomTypes) setRoomTypes(tRes.roomTypes);
    setLoading(false);
  };

  useEffect(() => {
    loadRooms();
  }, [statusFilter, search]);

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      roomNumber,
      roomType: selectedType || roomTypes[0]?._id,
      floor,
      pricePerNight,
      status,
      capacity: 2,
    };

    if (editingRoom) {
      await fetchApi(`/rooms/${editingRoom._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await fetchApi('/rooms', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    setShowRoomModal(false);
    setEditingRoom(null);
    loadRooms();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Inventory & Rates</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Rooms & Room Types</h2>
        </div>
        <button
          onClick={() => {
            setEditingRoom(null);
            setRoomNumber('');
            setPricePerNight(200);
            setShowRoomModal(true);
          }}
          className="px-5 py-2.5 rounded-full btn-natural-primary text-xs uppercase tracking-wider flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Room
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#7A7D6D]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search room number..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#D1D1C6] text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#7A7D6D] font-medium">Status Filter:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-full bg-white border border-[#D1D1C6] text-xs font-semibold text-[#424B35]"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Reserved">Reserved</option>
            <option value="Occupied">Occupied</option>
            <option value="Cleaning">Cleaning</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {/* Room Inventory Table */}
      <div className="natural-card p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5DE] text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">
              <th className="py-3 px-4">Room No</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Floor</th>
              <th className="py-3 px-4">Rate / Night</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DE] text-xs">
            {rooms.map((room) => (
              <tr key={room._id} className="hover:bg-[#F5F5F0]">
                <td className="py-3.5 px-4 font-mono font-bold text-[#5A5A40]">Room {room.roomNumber}</td>
                <td className="py-3.5 px-4 font-semibold text-[#424B35]">{room.roomType?.name || 'Standard'}</td>
                <td className="py-3.5 px-4 text-[#7A7D6D]">Floor {room.floor}</td>
                <td className="py-3.5 px-4 font-bold text-[#424B35]">${room.pricePerNight}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                      room.status === 'Available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : room.status === 'Occupied'
                        ? 'bg-[#5A5A40] text-white'
                        : room.status === 'Cleaning'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {room.status}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <button
                    onClick={() => {
                      setEditingRoom(room);
                      setRoomNumber(room.roomNumber);
                      setPricePerNight(room.pricePerNight);
                      setFloor(room.floor);
                      setStatus(room.status);
                      setShowRoomModal(true);
                    }}
                    className="p-1.5 rounded-full hover:bg-[#EAE9E1] text-[#5A5A40]"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showRoomModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveRoom}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D1D1C6] shadow-2xl space-y-4"
          >
            <div className="border-b border-[#E5E5DE] pb-3 flex justify-between items-center">
              <h3 className="font-serif text-2xl font-bold text-[#424B35]">
                {editingRoom ? 'Edit Room' : 'Add New Room'}
              </h3>
              <button type="button" onClick={() => setShowRoomModal(false)} className="text-[#7A7D6D] font-bold text-sm">
                ✕
              </button>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Room Number</label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Room Type</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs"
              >
                {roomTypes.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} (Base ${t.basePrice})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Floor</label>
                <input
                  type="number"
                  value={floor}
                  onChange={(e) => setFloor(Number(e.target.value))}
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Rate / Night ($)</label>
                <input
                  type="number"
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value))}
                  className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Current Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-semibold"
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Occupied">Occupied</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Maintenance">Maintenance</option>
              </select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowRoomModal(false)}
                className="w-1/2 py-2.5 rounded-full btn-natural-outline text-xs uppercase"
              >
                Cancel
              </button>
              <button type="submit" className="w-1/2 py-2.5 rounded-full btn-natural-primary text-xs uppercase">
                Save Room
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
