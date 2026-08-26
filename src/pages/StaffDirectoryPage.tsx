import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { UserPlus, Mail, Phone, ShieldCheck } from 'lucide-react';

export const StaffDirectoryPage: React.FC = () => {
  const [staff, setStaff] = useState<any[]>([]);

  useEffect(() => {
    fetchApi('/staff').then((res) => {
      if (res.success && res.staff) setStaff(res.staff);
    });
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="border-b border-[#E5E5DE] pb-4">
        <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Human Resources</span>
        <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Staff Roster & Roles</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {staff.map((s) => (
          <div key={s._id} className="natural-card p-6 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#424B35] text-white flex items-center justify-center font-serif font-bold text-sm">
                {s.name?.charAt(0)}
              </div>
              <div>
                <h4 className="font-serif font-bold text-lg text-[#424B35]">{s.name}</h4>
                <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#5A5A40] bg-[#EAE9E1] px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                  {s.role}
                </span>
              </div>
            </div>

            <div className="space-y-1 text-xs text-[#7A7D6D] pt-2 border-t border-[#E5E5DE]">
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#5A5A40]" /> {s.email}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
