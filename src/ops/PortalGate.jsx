import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ShieldCheck, ArrowRight, Eye, EyeOff } from 'lucide-react';
import {
  apiClient,
  clearWorkspaceCaches,
  saveAuthResponseToSession
} from '../services/apiClient';
import AegisLogo from '../components/AegisLogo';

export default function PortalGate() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Credentials are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.post('/sys-9x7k/session', {
        email: email.trim(),
        password
      });

      if (res?.error) {
        toast.error(res.error);
        return;
      }

      clearWorkspaceCaches();
      saveAuthResponseToSession(res);
      toast.success('Authenticated');
      navigate('/dashboard/apps', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] flex flex-col justify-center items-center p-6 text-[#111111]">
      <div className="w-full max-w-sm bg-[#F6F5EC] border-[2px] border-[#FAD337] rounded-[24px] p-8 space-y-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B0B0B] text-[#FAD337] flex items-center justify-center">
            <AegisLogo tone="light" className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-editorial text-lg text-[#111111] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Control Gate</span>
            </h1>
            <p className="text-[11px] text-[#54524B]">Authorized operator credentials</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-[#111111] block mb-1">Operator Email</label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@domain"
              className="w-full px-3.5 py-2.5 bg-white border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
            />
          </div>

          <div>
            <label className="font-bold text-[#111111] block mb-1">Passphrase</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter passphrase"
                className="w-full px-3.5 py-2.5 pr-10 bg-white border border-[#E2E0D0] rounded-xl focus:outline-none focus:border-[#0B0B0B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#54524B] hover:text-[#111111] cursor-pointer"
                aria-label="Toggle visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#0B0B0B] hover:bg-[#222220] text-[#FAD337] font-bold rounded-full flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>{loading ? 'Verifying...' : 'Authenticate'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
