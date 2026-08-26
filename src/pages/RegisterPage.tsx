import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { UserPlus, AlertCircle } from 'lucide-react';

interface RegisterPageProps {
  setActiveTab: (tab: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ setActiveTab }) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('guest');

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const res = await register(name, email, password, role, phone);
    setLoading(false);

    if (res.success) {
      setActiveTab('dashboard');
    } else {
      setErrorMsg(res.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[500px] flex items-center justify-center py-12 px-4 animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#D1D1C6] shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#5A5A40] text-white rounded-full flex items-center justify-center font-serif text-2xl mx-auto">
            L
          </div>
          <h2 className="text-3xl font-serif font-bold text-[#424B35]">Create Account</h2>
          <p className="text-xs text-[#7A7D6D]">Join LuxuryStay Sanctuary</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium"
            >
              <option value="guest">Guest</option>
              <option value="receptionist">Receptionist</option>
              <option value="housekeeping">Housekeeping</option>
              <option value="manager">Manager</option>
              <option value="admin">Administrator</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full btn-natural-primary text-xs uppercase font-bold"
          >
            {loading ? 'Registering...' : 'Complete Registration'}
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-[#7A7D6D]">
          Already have an account?{' '}
          <button onClick={() => setActiveTab('login')} className="font-bold text-[#5A5A40] underline">
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};
