import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { LogIn, Sparkles, AlertCircle } from 'lucide-react';

interface LoginPageProps {
  setActiveTab: (tab: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ setActiveTab }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@luxurystay.com');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      setActiveTab('dashboard');
    } else {
      setErrorMsg(res.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-[500px] flex items-center justify-center py-12 px-4 animate-in fade-in duration-300">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#D1D1C6] shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-[#5A5A40] text-white rounded-full flex items-center justify-center font-serif text-2xl mx-auto">
            L
          </div>
          <h2 className="text-3xl font-serif font-bold text-[#424B35]">Sign In</h2>
          <p className="text-xs text-[#7A7D6D]">Access LuxuryStay System Portal</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium text-[#424B35]"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase text-[#7A7D6D]">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-1 p-3 rounded-xl bg-[#F5F5F0] border border-[#D1D1C6] font-medium text-[#424B35]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full btn-natural-primary text-xs uppercase font-bold"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center pt-2 text-xs text-[#7A7D6D]">
          Don&apos;t have an account?{' '}
          <button onClick={() => setActiveTab('register')} className="font-bold text-[#5A5A40] underline">
            Register Here
          </button>
        </div>
      </div>
    </div>
  );
};
