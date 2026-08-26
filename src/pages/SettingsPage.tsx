import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { Settings, Save, CheckCircle2 } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<any>({
    hotelName: 'LuxuryStay Hospitality',
    taxPercentage: 12,
    currency: 'USD',
    checkInTime: '15:00',
    checkOutTime: '11:00',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchApi('/settings').then((res) => {
      if (res.success && res.settings) setSettings(res.settings);
    });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetchApi('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="border-b border-[#E5E5DE] pb-4">
        <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">System Configuration</span>
        <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Hotel Settings</h2>
      </div>

      {saved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Settings successfully saved to MongoDB!
        </div>
      )}

      <form onSubmit={handleSave} className="natural-card p-8 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Hotel Property Name</label>
            <input
              type="text"
              value={settings.hotelName}
              onChange={(e) => setSettings({ ...settings, hotelName: e.target.value })}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Tax Percentage (%)</label>
            <input
              type="number"
              value={settings.taxPercentage}
              onChange={(e) => setSettings({ ...settings, taxPercentage: Number(e.target.value) })}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Standard Check-In Time</label>
            <input
              type="time"
              value={settings.checkInTime}
              onChange={(e) => setSettings({ ...settings, checkInTime: e.target.value })}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Standard Check-Out Time</label>
            <input
              type="time"
              value={settings.checkOutTime}
              onChange={(e) => setSettings({ ...settings, checkOutTime: e.target.value })}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-bold"
            />
          </div>
        </div>

        <button type="submit" className="px-8 py-3 rounded-full btn-natural-primary text-xs uppercase flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Preferences
        </button>
      </form>
    </div>
  );
};
