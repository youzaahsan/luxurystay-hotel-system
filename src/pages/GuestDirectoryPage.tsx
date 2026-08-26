import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { Users, Mail, Phone, Calendar } from 'lucide-react';

export const GuestDirectoryPage: React.FC = () => {
  const [guests, setGuests] = useState<any[]>([]);

  useEffect(() => {
    fetchApi('/guests').then((res) => {
      if (res.success && res.guests) setGuests(res.guests);
    });
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="border-b border-[#E5E5DE] pb-4">
        <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">CRM Records</span>
        <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Guest Directory</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guests.map((g) => (
          <div key={g._id} className="natural-card p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#5A5A40] text-white flex items-center justify-center font-serif font-bold text-sm">
                {g.name?.charAt(0)}
              </div>
              <div>
                <h4 className="font-serif font-bold text-lg text-[#424B35]">{g.name}</h4>
                <p className="text-[10px] text-[#7A7D6D] uppercase tracking-wider">VIP Level: {g.role || 'Guest'}</p>
              </div>
            </div>

            <div className="space-y-1 text-xs text-[#7A7D6D] pt-2 border-t border-[#E5E5DE]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#5A5A40]" /> {g.email}
              </div>
              {g.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#5A5A40]" /> {g.phone}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
