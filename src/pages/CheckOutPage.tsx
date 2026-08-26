import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import {
  LogOut,
  Receipt,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  DollarSign,
  Printer,
  Sparkles,
} from 'lucide-react';

export const CheckOutPage: React.FC = () => {
  const [checkedInReservations, setCheckedInReservations] = useState<any[]>([]);
  const [selectedRes, setSelectedRes] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'Cash' | 'Bank Transfer'>('Card');

  const [loading, setLoading] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const loadCheckedIn = async () => {
    setLoading(true);
    const res = await fetchApi('/reservations');
    if (res.success && res.reservations) {
      const active = res.reservations.filter((r: any) => r.status === 'Checked-in');
      setCheckedInReservations(active);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCheckedIn();
  }, []);

  const handleProcessCheckout = async () => {
    if (!selectedRes) return;
    setLoading(true);
    setErrorMsg('');

    const res = await fetchApi('/checkout', {
      method: 'POST',
      body: JSON.stringify({
        reservationId: selectedRes._id,
        discountAmount,
        paymentMethod,
      }),
    });

    setLoading(false);

    if (res.success) {
      setCheckoutResult(res);
      setSelectedRes(null);
      loadCheckedIn();
    } else {
      setErrorMsg(res.message || 'Check-out processing failed');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Billing & Departure</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Check-Out & Settlement</h2>
        </div>
        <button onClick={loadCheckedIn} className="px-4 py-2 rounded-full btn-natural-outline text-xs uppercase">
          Refresh List
        </button>
      </div>

      {/* Invoice / Checkout Success Screen */}
      {checkoutResult && (
        <div className="bg-white rounded-3xl p-8 border border-[#D1D1C6] shadow-2xl space-y-6 animate-in zoom-in-95 duration-300">
          <div className="flex items-center justify-between border-b border-[#E5E5DE] pb-4">
            <div>
              <span className="text-[10px] font-bold text-[#8FBC8F] uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">
                Settled & Checked Out
              </span>
              <h3 className="font-serif text-2xl font-bold text-[#424B35] mt-1">
                Invoice #{checkoutResult.invoice?.invoiceNumber}
              </h3>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-full btn-natural-outline text-xs flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs bg-[#F5F5F0] p-4 rounded-2xl">
            <div>
              <p className="text-[#7A7D6D]">Guest Name:</p>
              <p className="font-bold text-[#424B35]">{checkoutResult.reservation?.guest?.name}</p>
            </div>
            <div>
              <p className="text-[#7A7D6D]">Room:</p>
              <p className="font-bold text-[#424B35]">Room {checkoutResult.reservation?.room?.roomNumber}</p>
            </div>
            <div>
              <p className="text-[#7A7D6D]">Total Settled:</p>
              <p className="font-bold text-[#424B35] text-sm">${checkoutResult.invoice?.finalTotal}</p>
            </div>
            <div>
              <p className="text-[#7A7D6D]">Room Transition:</p>
              <p className="font-bold text-[#D2691E]">Set to &lsquo;Cleaning&rsquo; (Task Auto-Created)</p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={() => setCheckoutResult(null)}
              className="px-6 py-2.5 rounded-full btn-natural-primary text-xs uppercase"
            >
              Done & Return
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {errorMsg}
        </div>
      )}

      {/* Currently Occupied Rooms List */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#424B35]">
          Occupied Rooms Pending Check-Out ({checkedInReservations.length})
        </h3>

        {checkedInReservations.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E5DE] space-y-2">
            <LogOut className="w-12 h-12 text-[#7A7D6D] mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-bold text-[#424B35]">No Checked-In Guests Pending Departure</h4>
            <p className="text-xs text-[#7A7D6D]">All currently occupied rooms are settled or no check-outs scheduled.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {checkedInReservations.map((res) => (
              <div key={res._id} className="natural-card p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start border-b border-[#E5E5DE] pb-3">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#5A5A40]">{res.reservationId}</span>
                      <h4 className="font-serif text-lg font-bold text-[#424B35]">{res.guest?.name || 'Guest'}</h4>
                    </div>
                    <span className="bg-[#D2691E] text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase">
                      Room {res.room?.roomNumber || 'N/A'} (Occupied)
                    </span>
                  </div>

                  <div className="space-y-1 text-xs text-[#7A7D6D]">
                    <div className="flex justify-between">
                      <span>Room Rate ({res.numberOfNights} nights):</span>
                      <span className="font-semibold text-[#424B35]">${res.roomCharges}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Services Total:</span>
                      <span className="font-semibold text-[#424B35]">${res.servicesTotal || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Tax (12%):</span>
                      <span className="font-semibold text-[#424B35]">${res.taxAmount}</span>
                    </div>
                    <div className="flex justify-between font-bold text-[#424B35] text-sm pt-2 border-t border-[#E5E5DE]">
                      <span>Estimated Total:</span>
                      <span>${res.totalAmount}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedRes(res)}
                  className="w-full py-2.5 rounded-full btn-natural-primary text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <Receipt className="w-4 h-4" /> Calculate Final Bill & Check-Out
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Checkout Calculation Modal */}
      {selectedRes && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#D1D1C6] shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            <div className="border-b border-[#E5E5DE] pb-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-[#7A7D6D] uppercase">Billing Settlement</span>
                <h3 className="font-serif text-2xl font-bold text-[#424B35]">
                  {selectedRes.guest?.name} (Room {selectedRes.room?.roomNumber})
                </h3>
              </div>
              <button onClick={() => setSelectedRes(null)} className="text-[#7A7D6D] font-bold text-sm">
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 bg-[#F5F5F0] rounded-2xl space-y-2">
                <div className="flex justify-between">
                  <span>Room Charges ({selectedRes.numberOfNights} nights):</span>
                  <span>${selectedRes.roomCharges}</span>
                </div>
                <div className="flex justify-between">
                  <span>Additional Service Charges:</span>
                  <span>${selectedRes.servicesTotal || 0}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>Discount:</span>
                  <span>-${discountAmount}</span>
                </div>
                <div className="flex justify-between font-bold text-[#424B35] pt-2 border-t border-[#D1D1C6] text-sm">
                  <span>Final Total After Tax:</span>
                  <span>
                    $
                    {(
                      Math.max(0, selectedRes.roomCharges + (selectedRes.servicesTotal || 0) - discountAmount) *
                      1.12
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">
                    Apply Discount ($)
                  </label>
                  <input
                    type="number"
                    value={discountAmount}
                    onChange={(e) => setDiscountAmount(Number(e.target.value))}
                    className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium"
                    min="0"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium"
                  >
                    <option value="Card">Credit / Debit Card</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Wire Transfer</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setSelectedRes(null)}
                className="w-1/2 py-3 rounded-full btn-natural-outline text-xs uppercase"
              >
                Cancel
              </button>
              <button
                onClick={handleProcessCheckout}
                disabled={loading}
                className="w-1/2 py-3 rounded-full btn-natural-primary text-xs uppercase"
              >
                {loading ? 'Processing...' : 'Complete Check-Out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
