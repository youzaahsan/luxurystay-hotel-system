import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import { History, ShieldCheck } from 'lucide-react';

export const ActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchApi('/activity-logs').then((res) => {
      if (res.success && res.logs) setLogs(res.logs);
    });
  }, []);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="border-b border-[#E5E5DE] pb-4">
        <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Audit Trail</span>
        <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Activity Audit Logs</h2>
      </div>

      <div className="natural-card p-6 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E5DE] text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">User</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5DE] text-xs">
            {logs.map((log) => (
              <tr key={log._id} className="hover:bg-[#F5F5F0]">
                <td className="py-3.5 px-4 font-mono text-[#7A7D6D]">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="py-3.5 px-4 font-bold text-[#424B35]">{log.user?.name || 'System'}</td>
                <td className="py-3.5 px-4 font-semibold text-[#5A5A40]">{log.action}</td>
                <td className="py-3.5 px-4 text-[#7A7D6D]">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
