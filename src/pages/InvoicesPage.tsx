import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { Receipt, Printer, Search } from 'lucide-react';

export const InvoicesPage: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  useEffect(() => {
    fetchApi('/invoices').then((res) => {
      if (res.success && res.invoices) setInvoices(res.invoices);
    });
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Financial Records</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Invoices & Folios</h2>
        </div>
      </div>

      <div className="natural-card p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5DE] text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">
              <th className="py-3 px-4">Invoice No</th>
              <th className="py-3 px-4">Guest</th>
              <th className="py-3 px-4">Room</th>
              <th className="py-3 px-4">Issue Date</th>
              <th className="py-3 px-4">Total Settled</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DE] text-xs">
            {invoices.map((inv) => (
              <tr key={inv._id} className="hover:bg-[#F5F5F0]">
                <td className="py-3.5 px-4 font-mono font-bold text-[#5A5A40]">{inv.invoiceNumber}</td>
                <td className="py-3.5 px-4 font-semibold text-[#424B35]">{inv.guest?.name || 'Guest'}</td>
                <td className="py-3.5 px-4 font-bold">Room {inv.room?.roomNumber}</td>
                <td className="py-3.5 px-4 text-[#7A7D6D]">{new Date(inv.issueDate).toLocaleDateString()}</td>
                <td className="py-3.5 px-4 font-bold text-[#424B35]">${inv.finalTotal}</td>
                <td className="py-3.5 px-4">
                  <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-[10px] font-bold uppercase">
                    {inv.paymentStatus}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <button
                    onClick={() => setSelectedInvoice(inv)}
                    className="px-3 py-1 rounded-full btn-natural-outline text-[10px] font-bold uppercase"
                  >
                    View Folio
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Folio Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-lg w-full border border-[#D1D1C6] shadow-2xl space-y-6">
            <div className="border-b border-[#E5E5DE] pb-4 flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-[#7A7D6D] uppercase">LuxuryStay Hospitality</span>
                <h3 className="font-serif text-2xl font-bold text-[#424B35]">Invoice #{selectedInvoice.invoiceNumber}</h3>
              </div>
              <button onClick={() => setSelectedInvoice(null)} className="text-[#7A7D6D] font-bold text-sm">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7A7D6D]">Guest Name:</span>
                <span className="font-bold">{selectedInvoice.guest?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A7D6D]">Room Number:</span>
                <span className="font-bold">Room {selectedInvoice.room?.roomNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7A7D6D]">Stay Nights:</span>
                <span className="font-bold">{selectedInvoice.numberOfNights} nights</span>
              </div>

              <div className="border-t border-b border-[#E5E5DE] py-3 space-y-2">
                <div className="font-bold text-[10px] uppercase text-[#7A7D6D]">Line Items</div>
                {selectedInvoice.lineItems?.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between">
                    <span>{item.description}</span>
                    <span className="font-semibold">${item.amount}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between font-serif text-lg font-bold text-[#424B35] pt-2">
                <span>Final Amount Paid:</span>
                <span>${selectedInvoice.finalTotal}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button onClick={() => window.print()} className="px-5 py-2.5 rounded-full btn-natural-primary text-xs uppercase flex items-center gap-1.5">
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
