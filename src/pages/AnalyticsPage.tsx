import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { BarChart3, TrendingUp, DollarSign, BedDouble } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const [trends, setTrends] = useState<any[]>([]);

  useEffect(() => {
    fetchApi('/analytics/trends').then((res) => {
      if (res.success && res.revenueTrends) setTrends(res.revenueTrends);
    });
  }, []);

  const chartData = trends.map((t) => ({
    month: t._id,
    revenue: t.revenue,
    bookings: t.bookingsCount,
  }));

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="border-b border-[#E5E5DE] pb-4">
        <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Executive Intelligence</span>
        <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Financial Analytics & Reports</h2>
      </div>

      <div className="natural-card p-6 space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#424B35]">Monthly Revenue Distribution</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E5DE" />
              <XAxis dataKey="month" stroke="#7A7D6D" fontSize={11} />
              <YAxis stroke="#7A7D6D" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderRadius: '12px' }} />
              <Bar dataKey="revenue" fill="#5A5A40" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
