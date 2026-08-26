import React, { useState, useEffect } from 'react';
import { fetchApi } from '../api/client.js';
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertTriangle,
  UserCheck,
  BedDouble,
  RefreshCw,
  Sparkles,
} from 'lucide-react';

export const HousekeepingPage: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadTasks = async () => {
    setLoading(true);
    const res = await fetchApi('/housekeeping');
    if (res.success && res.tasks) {
      setTasks(res.tasks);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleStatusChange = async (taskId: string, status: string) => {
    setSuccessMsg('');
    const res = await fetchApi(`/housekeeping/${taskId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });

    if (res.success) {
      setSuccessMsg(`Task status updated to '${status}'. ${status === 'Completed' ? 'Room set to Available!' : ''}`);
      loadTasks();
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16 animate-in fade-in duration-300">
      <div className="flex justify-between items-center border-b border-[#E5E5DE] pb-4">
        <div>
          <span className="text-[10px] font-bold text-[#7A7D6D] uppercase tracking-wider">Facility Operations</span>
          <h2 className="text-3xl font-serif font-semibold text-[#424B35]">Housekeeping & Cleaning Tasks</h2>
        </div>
        <button onClick={loadTasks} className="px-4 py-2 rounded-full btn-natural-outline text-xs uppercase flex items-center gap-1.5">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Rules Notice */}
      <div className="bg-[#FEFEFB] p-4 rounded-2xl border border-[#D1D1C6] text-xs text-[#7A7D6D] flex items-center gap-3 shadow-xs">
        <Sparkles className="w-5 h-5 text-[#5A5A40] shrink-0" />
        <p>
          <strong className="text-[#424B35]">Automated Rule 7:</strong> Marking a cleaning task as <span className="font-bold text-emerald-700">&lsquo;Completed&rsquo;</span> automatically updates the room status from &lsquo;Cleaning&rsquo; back to &lsquo;Available&rsquo; in real-time.
        </p>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        <h3 className="font-serif text-xl font-bold text-[#424B35]">Active Housekeeping Roster ({tasks.length})</h3>

        {tasks.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#E5E5DE] space-y-2">
            <ClipboardList className="w-12 h-12 text-[#7A7D6D] mx-auto opacity-50" />
            <h4 className="font-serif text-lg font-bold text-[#424B35]">No Housekeeping Tasks Found</h4>
            <p className="text-xs text-[#7A7D6D]">All guest rooms are pristine and ready for check-in.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {tasks.map((task) => (
              <div key={task._id} className="natural-card p-6 space-y-4 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex justify-between items-start border-b border-[#E5E5DE] pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-[#7A7D6D] uppercase">Priority: {task.priority}</span>
                      <h4 className="font-serif text-xl font-bold text-[#424B35]">
                        Room {task.room?.roomNumber || 'N/A'} ({task.taskType})
                      </h4>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                        task.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : task.status === 'In Progress'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>

                  <p className="text-xs text-[#7A7D6D] italic">&ldquo;{task.notes || 'Standard room turnover protocol'}&rdquo;</p>
                  <div className="text-[10px] text-[#7A7D6D]">
                    Created: {new Date(task.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  {task.status !== 'In Progress' && task.status !== 'Completed' && (
                    <button
                      onClick={() => handleStatusChange(task._id, 'In Progress')}
                      className="w-1/2 py-2 rounded-full bg-[#EAE9E1] text-[#424B35] font-bold text-xs hover:bg-[#D1D1C6]"
                    >
                      Start Cleaning
                    </button>
                  )}

                  {task.status !== 'Completed' && (
                    <button
                      onClick={() => handleStatusChange(task._id, 'Completed')}
                      className="w-full py-2.5 rounded-full btn-natural-primary text-xs uppercase"
                    >
                      Mark Complete & Set Room Available
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
