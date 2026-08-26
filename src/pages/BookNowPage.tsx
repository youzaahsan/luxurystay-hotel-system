import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { useAuth } from '../context/AuthContext.js';
import {
  Calendar,
  Users,
  BedDouble,
  Search,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  CreditCard,
  Clock,
  ArrowRight,
} from 'lucide-react';

interface BookNowPageProps {
  setActiveTab: (tab: string) => void;
}

export const BookNowPage: React.FC<BookNowPageProps> = ({ setActiveTab }) => {
  const { user } = useAuth();

  // Date defaults: Check-in tomorrow, Check-out 3 days later
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const threeDaysLater = new Date();
  threeDaysLater.setDate(threeDaysLater.getDate() + 4);

  const [checkIn, setCheckIn] = useState<string>(tomorrow.toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState<string>(threeDaysLater.toISOString().split('T')[0]);
  const [guestsCount, setGuestsCount] = useState<number>(2);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [selectedRoomType, setSelectedRoomType] = useState<string>('');

  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<any>(null);

  const [specialRequests, setSpecialRequests] = useState<string>('');
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchApi('/room-types').then((res) => {
      if (res.success && res.roomTypes) setRoomTypes(res.roomTypes);
    });
    handleSearch();
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    setSelectedRoomForBooking(null);

    const query = new URLSearchParams({
      checkIn,
      checkOut,
      guests: guestsCount.toString(),
      ...(selectedRoomType ? { roomTypeId: selectedRoomType } : {}),
    });

    const res = await fetchApi(`/rooms/check-availability?${query.toString()}`);
    setLoading(false);

    if (res.success) {
      setAvailableRooms(res.rooms || []);
    } else {
      setErrorMsg(res.message || 'Failed to search room availability');
      setAvailableRooms([]);
    }
  };

  // Calculate nights
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const handleCreateReservation = async () => {
    if (!selectedRoomForBooking) return;
    setIsSubmitting(true);
    setErrorMsg('');

    const res = await fetchApi('/reservations', {
      method: 'POST',
      body: JSON.stringify({
        roomId: selectedRoomForBooking._id,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfGuests: guestsCount,
        specialRequests,
      }),
    });

    setIsSubmitting(false);

    if (res.success) {
      setBookingSuccess(res.reservation);
      setSelectedRoomForBooking(null);
    } else {
      setErrorMsg(res.message || 'Reservation failed');
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#7A7D6D] bg-white px-3 py-1 rounded-full border border-[#D1D1C6]">
          Real-Time Inventory Engine
        </span>
        <h2 className="text-3xl sm:text-4xl font-serif font-semibold text-[#424B35]">
          Reserve Your Luxury Suite
        </h2>
        <p className="text-xs text-[#7A7D6D]">
          Search available rooms in real-time. Overlap & double-booking prevention enforced via MongoDB transaction rules.
        </p>
      </div>

      {/* Success Banner */}
      {bookingSuccess && (
        <div className="bg-white rounded-3xl p-8 border-2 border-[#8FBC8F] shadow-xl text-center space-y-4 animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 bg-[#8FBC8F]/20 text-[#424B35] rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-[#424B35]">Reservation Confirmed!</h3>
          <p className="text-xs text-[#7A7D6D] max-w-md mx-auto">
            Your booking reference is <span className="font-mono font-bold text-[#5A5A40] text-sm">{bookingSuccess.reservationId}</span>. A confirmation notification has been sent to staff and logged in your account history.
          </p>

          <div className="bg-[#F5F5F0] p-4 rounded-2xl max-w-md mx-auto text-xs text-left space-y-1">
            <div className="flex justify-between">
              <span className="text-[#7A7D6D]">Dates:</span>
              <span className="font-semibold">{new Date(bookingSuccess.checkInDate).toLocaleDateString()} &rarr; {new Date(bookingSuccess.checkOutDate).toLocaleDateString()} ({bookingSuccess.numberOfNights} nights)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7A7D6D]">Total Amount:</span>
              <span className="font-bold text-[#424B35]">${bookingSuccess.totalAmount}</span>
            </div>
          </div>

          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setBookingSuccess(null);
                handleSearch();
              }}
              className="px-6 py-2.5 rounded-full btn-natural-outline text-xs uppercase"
            >
              Book Another Room
            </button>
            <button
              onClick={() => setActiveTab('reservations-manage')}
              className="px-6 py-2.5 rounded-full btn-natural-primary text-xs uppercase"
            >
              View My Bookings
            </button>
          </div>
        </div>
      )}

      {/* Search Bar Panel */}
      <form
        onSubmit={handleSearch}
        className="bg-white rounded-3xl p-6 border border-[#D1D1C6] shadow-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end"
      >
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A7D6D] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Check-In Date
          </label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium text-[#424B35] focus:outline-hidden focus:border-[#5A5A40]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A7D6D] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> Check-Out Date
          </label>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium text-[#424B35] focus:outline-hidden focus:border-[#5A5A40]"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A7D6D] flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> Guests Count
          </label>
          <select
            value={guestsCount}
            onChange={(e) => setGuestsCount(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-2xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium text-[#424B35] focus:outline-hidden focus:border-[#5A5A40]"
          >
            {[1, 2, 3, 4, 5, 6].map((num) => (
              <option key={num} value={num}>
                {num} {num === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-full btn-natural-primary text-xs uppercase tracking-wider flex items-center justify-center gap-2"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Searching...' : 'Check Availability'}
        </button>
      </form>

      {/* Error Message */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Available Rooms Grid */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-serif text-xl font-bold text-[#424B35]">
            Available Suites ({availableRooms.length})
          </h3>
          <span className="text-xs text-[#7A7D6D]">
            Selected stay: <strong className="text-[#424B35]">{nights} nights</strong> ({checkIn} to {checkOut})
          </span>
        </div>

        {availableRooms.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E5DE] space-y-3">
            <BedDouble className="w-12 h-12 text-[#7A7D6D] mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-bold text-[#424B35]">No Available Rooms For Selected Dates</h4>
            <p className="text-xs text-[#7A7D6D] max-w-sm mx-auto">
              All suites in this category are reserved for these dates. Try adjusting check-in or check-out dates.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {availableRooms.map((room) => {
              const roomCharges = room.pricePerNight * nights;
              const estimatedTax = Number(((roomCharges * 12) / 100).toFixed(2));
              const estimatedTotal = Number((roomCharges + estimatedTax).toFixed(2));

              return (
                <div key={room._id} className="natural-card overflow-hidden flex flex-col justify-between p-5 space-y-4">
                  <div className="space-y-3">
                    <div className="h-44 bg-[#EAE9E1] rounded-2xl overflow-hidden relative">
                      <img
                        src={room.images?.[0] || room.roomType?.images?.[0] || 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=800&auto=format&fit=crop'}
                        alt={`Room ${room.roomNumber}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-[#424B35] font-serif font-bold text-xs px-3 py-1 rounded-full border border-[#D1D1C6]">
                        Room {room.roomNumber} (Floor {room.floor})
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-serif text-xl font-bold text-[#424B35]">{room.roomType?.name || 'Deluxe Suite'}</h4>
                        <span className="text-base font-serif font-bold text-[#5A5A40]">${room.pricePerNight}<span className="text-[10px] font-sans font-normal text-[#7A7D6D]">/night</span></span>
                      </div>
                      <p className="text-xs text-[#7A7D6D] mt-1">{room.description || room.roomType?.description}</p>
                    </div>

                    {/* Cost breakdown pill */}
                    <div className="p-3 bg-[#F5F5F0] rounded-xl text-xs space-y-1">
                      <div className="flex justify-between text-[#7A7D6D]">
                        <span>{nights} nights @ ${room.pricePerNight}:</span>
                        <span>${roomCharges}</span>
                      </div>
                      <div className="flex justify-between text-[#7A7D6D]">
                        <span>Est. Tax (12%):</span>
                        <span>${estimatedTax}</span>
                      </div>
                      <div className="flex justify-between font-bold text-[#424B35] pt-1 border-t border-[#D1D1C6]">
                        <span>Total Est:</span>
                        <span>${estimatedTotal}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedRoomForBooking(room)}
                    className="w-full py-2.5 rounded-full btn-natural-primary text-xs uppercase tracking-wider"
                  >
                    Select Room {room.roomNumber}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {selectedRoomForBooking && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#D1D1C6] shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            <div className="border-b border-[#E5E5DE] pb-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-[#7A7D6D] uppercase">Confirm Booking</span>
                <h3 className="font-serif text-2xl font-bold text-[#424B35]">Room {selectedRoomForBooking.roomNumber}</h3>
              </div>
              <button
                onClick={() => setSelectedRoomForBooking(null)}
                className="text-[#7A7D6D] hover:text-[#424B35] font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 bg-[#F5F5F0] rounded-2xl space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#7A7D6D]">Suite Type:</span>
                  <span className="font-bold">{selectedRoomForBooking.roomType?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A7D6D]">Dates:</span>
                  <span className="font-bold">{checkIn} &rarr; {checkOut} ({nights} nights)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7A7D6D]">Guests:</span>
                  <span className="font-bold">{guestsCount} Guest(s)</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#D1D1C6] font-serif text-base font-bold text-[#424B35]">
                  <span>Total Charges:</span>
                  <span>${(selectedRoomForBooking.pricePerNight * nights * 1.12).toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#7A7D6D]">
                  Special Requests / Preferences
                </label>
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g. High floor, extra towels, early check-in preference..."
                  className="w-full mt-1.5 p-3 rounded-2xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs focus:outline-hidden focus:border-[#5A5A40]"
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setSelectedRoomForBooking(null)}
                className="w-1/2 py-3 rounded-full btn-natural-outline text-xs uppercase"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateReservation}
                disabled={isSubmitting}
                className="w-1/2 py-3 rounded-full btn-natural-primary text-xs uppercase"
              >
                {isSubmitting ? 'Confirming...' : 'Confirm Reservation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
