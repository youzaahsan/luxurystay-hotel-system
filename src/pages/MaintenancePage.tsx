import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import {
  Wrench,
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCw,
  BedDouble,
  ShieldAlert,
} from 'lucide-react';

export const MaintenancePage: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [issueType, setIssueType] = useState('Plumbing');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [mRes, rRes] = await Promise.all([fetchApi('/maintenance'), fetchApi('/rooms')]);
    if (mRes.success && mRes.requests) setRequests(mRes.requests);
    if (rRes.success && rRes.rooms) setRooms(rRes.rooms);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomId || !description) return;

    setErrorMsg('');
    const res = await fetchApi('/maintenance', {
      method: 'POST',
      body: JSON.stringify({
        roomId: selectedRoomId,
        issueType,
        description,
        priority,
      }),
    });

    if (res.success) {
      setSuccessMsg('Maintenance issue reported. Room status updated to Maintenance!');
      setShowModal(false);
      setDescription('');
      loadData();
    } else {
      setErrorMsg(res.message || 'Failed to report maintenance');
    }
  };

  const handleResolve = async (reqId: string) => {
    setSuccessMsg('');
    const res = await fetchApi(`/maintenance/${reqId}/resolve`, {
      method: 'PUT',
      body: JSON.stringify({ resolutionNotes: 'Resolved by maintenance staff' }),
    });

    if (res.success) {
      setSuccessMsg('Issue resolved and room status updated!');
      loadData();
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Engineering & Repairs</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Maintenance Logs</h2>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-5 py-2.5 rounded-full btn-natural-primary text-xs uppercase tracking-wider flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Report Issue
        </button>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Maintenance Request List */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#424B35]">Active Maintenance Tickets ({requests.length})</h3>

        {requests.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E5DE] space-y-2">
            <Wrench className="w-12 h-12 text-[#7A7D6D] mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-bold text-[#424B35]">No Maintenance Tickets Open</h4>
            <p className="text-xs text-[#7A7D6D]">All hotel systems and suite amenities operating in peak condition.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {requests.map((req) => (
              <div key={req._id} className="natural-card p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start border-b border-[#E5E5DE] pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-[#D2691E] uppercase">Category: {req.issueType}</span>
                      <h4 className="font-serif text-xl font-bold text-[#424B35]">
                        Room {req.room?.roomNumber || 'N/A'}
                      </h4>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        req.status === 'Resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {req.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#424B35] leading-relaxed">{req.description}</p>
                  <div className="text-[10px] text-[#7A7D6D]">
                    Reported: {new Date(req.createdAt).toLocaleString()}
                  </div>
                </div>

                {req.status !== 'Resolved' && (
                  <button
                    onClick={() => handleResolve(req._id)}
                    className="w-full py-2.5 rounded-full btn-natural-outline text-xs uppercase"
                  >
                    Mark Issue Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Report Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateRequest}
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-[#D1D1C6] shadow-2xl space-y-4"
          >
            <div className="border-b border-[#E5E5DE] pb-3 flex justify-between items-center">
              <h3 className="font-serif text-2xl font-bold text-[#424B35]">Report Maintenance</h3>
              <button type="button" onClick={() => setShowModal(false)} className="text-[#7A7D6D] font-bold text-sm">
                ✕
              </button>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">Select Room</label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium"
                required
              >
                <option value="">-- Choose Room --</option>
                {rooms.map((r) => (
                  <option key={r._id} value={r._id}>
                    Room {r.roomNumber} ({r.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">Issue Type</label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value)}
                className="w-full mt-1 p-2.5 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs font-medium"
              >
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="HVAC">HVAC / Air Conditioning</option>
                <option value="Furniture">Furniture</option>
                <option value="Appliance">Appliance</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A7D6D]">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the defect or repair needed..."
                className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] text-xs"
                rows={3}
                required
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
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
