import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import {
  BASE_URL,
  apiClient,
  clearWorkspaceCaches,
  saveAuthResponseToSession
} from '../services/apiClient';
import AegisLogo from '../components/AegisLogo';

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.8c2.2-2.1 3.6-5.1 3.6-8.8Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.8-3c-1.1.7-2.5 1.2-4.2 1.2-3.2 0-5.9-2.2-6.9-5.1H1.2v3.1C3.2 21.3 7.3 24 12 24Z" />
      <path fill="#FBBC05" d="M5.1 14.2c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l3.9-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.5-3.5C18 1.1 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l3.9 3.1c1-2.9 3.7-5 6.9-5Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0 fill-current" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.19-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.09 0 4.42-2.69 5.4-5.26 5.68.42.36.79 1.07.79 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="9.2" height="9.2" fill="#F25022" />
      <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00" />
      <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF" />
      <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900" />
    </svg>
  );
}

export default function AuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [authAction, setAuthAction] = useState('login'); // 'login' | 'signup'
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState(() => searchParams.get('email') || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthBusy, setOauthBusy] = useState(null);

  const redirectPath = searchParams.get('redirect') || '/dashboard/apps';
  const oauthStartedRef = useRef(false);

  useEffect(() => {
    const hash = window.location.hash;
    const urlParams = new URLSearchParams(window.location.search);
    const urlError = urlParams.get('error_description') || urlParams.get('error');

    if (urlError) {
      toast.error(decodeURIComponent(urlError));
      window.history.replaceState({}, document.title, '/auth');
      return;
    }

    if (!hash || !hash.includes('access_token=')) return;
    if (oauthStartedRef.current) return;

    const hashParams = new URLSearchParams(hash.slice(1));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    if (!accessToken) return;

    oauthStartedRef.current = true;
    // Strip the hash immediately before awaiting so React StrictMode remounts do not fire duplicate OAuth requests
    window.history.replaceState({}, document.title, '/auth');

    const finalizeOAuth = async () => {
      setLoading(true);
      try {
        let savedPending = {};
        try {
          savedPending = JSON.parse(sessionStorage.getItem('aegis_pending_oauth') || '{}');
          sessionStorage.removeItem('aegis_pending_oauth');
        } catch {}

        const res = await apiClient.post('/auth/oauth-session', {
          access_token: accessToken,
          refresh_token: refreshToken,
          company_name: savedPending.companyName || ''
        });

        if (res?.error) {
          toast.error(res.error);
          return;
        }

        clearWorkspaceCaches();
        const session = saveAuthResponseToSession(res);
        toast.success(`Signed in as ${session.email}`);
        navigate(savedPending.redirectPath || '/dashboard/apps', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    finalizeOAuth();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter your email and password.');
      return;
    }

    if (authAction === 'signup' && password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = authAction === 'signup' ? '/auth/signup' : '/auth/login';
      const payload = authAction === 'signup'
        ? {
            email: email.trim(),
            password,
            full_name: fullName.trim() || email.trim().split('@')[0],
            company_name: companyName.trim()
          }
        : {
            email: email.trim(),
            password
          };

      const res = await apiClient.post(endpoint, payload);

      if (res?.error) {
        toast.error(res.error);
        return;
      }

      clearWorkspaceCaches();
      const session = saveAuthResponseToSession(res);
      toast.success(
        authAction === 'signup'
          ? `Welcome to Aegis AI, ${session.full_name}!`
          : `Welcome back, ${session.full_name}`
      );
      navigate(redirectPath, { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    setOauthBusy(provider);
    try {
      try {
        sessionStorage.setItem(
          'aegis_pending_oauth',
          JSON.stringify({
            companyName: companyName.trim(),
            redirectPath
          })
        );
      } catch {}

      const callbackUrl = `${window.location.origin}/auth`;
      const response = await fetch(
        `${BASE_URL}/auth/oauth/${encodeURIComponent(provider)}?redirect_to=${encodeURIComponent(callbackUrl)}`
      );
      const data = await response.json();

      if (!response.ok || !data?.url) {
        toast.error(data?.error || `Could not start ${provider} sign-in.`);
        setOauthBusy(null);
        return;
      }

      window.location.href = data.url;
    } catch (err) {
      toast.error(err.message || `OAuth error with ${provider}`);
      setOauthBusy(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F5EC] flex flex-col justify-center items-center p-5 sm:p-6">
      <div className="w-full max-w-md bg-white border-[1.5px] border-[#0B0B0B] rounded-[24px] shadow-[0_20px_44px_-16px_rgba(11,11,11,0.14)] p-7 sm:p-8 space-y-5">
        {/* Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5 font-extrabold text-lg text-[#0B0B0B]">
            <AegisLogo className="w-6 h-6" />
            <span>Aegis AI</span>
          </Link>
          <h1 className="font-editorial text-2xl text-[#111111]">
            {authAction === 'login' ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="text-xs text-[#54524B]">
            Sign in to access your accounting, CRM, and documents workspace.
          </p>
        </div>

        {/* Sign In vs Create Account */}
        <div className="grid grid-cols-2 bg-[#EFECE0] p-1 rounded-full text-xs font-bold">
          <button
            type="button"
            onClick={() => setAuthAction('login')}
            className={`py-1.5 rounded-full transition-colors cursor-pointer ${
              authAction === 'login' ? 'bg-[#0B0B0B] text-white' : 'text-[#54524B] hover:text-[#111111]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setAuthAction('signup')}
            className={`py-1.5 rounded-full transition-colors cursor-pointer ${
              authAction === 'signup' ? 'bg-[#0B0B0B] text-white' : 'text-[#54524B] hover:text-[#111111]'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Social OAuth Providers */}
        <div className="space-y-2.5">
          <button
            type="button"
            disabled={Boolean(oauthBusy) || loading}
            onClick={() => handleOAuthLogin('google')}
            className="w-full py-2.5 px-4 bg-white hover:bg-[#FAF9F3] border-[1.5px] border-[#0B0B0B] rounded-full text-xs font-bold text-[#111111] flex items-center justify-center gap-2.5 transition cursor-pointer disabled:opacity-60"
          >
            <GoogleIcon />
            <span>{oauthBusy === 'google' ? 'Redirecting to Google...' : 'Continue with Google'}</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={Boolean(oauthBusy) || loading}
              onClick={() => handleOAuthLogin('github')}
              className="py-2.5 px-3 bg-[#FAF9F3] hover:bg-[#EFECE0] border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-full text-xs font-bold text-[#111111] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <GitHubIcon />
              <span>{oauthBusy === 'github' ? 'Redirecting...' : 'GitHub'}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(oauthBusy) || loading}
              onClick={() => handleOAuthLogin('azure')}
              className="py-2.5 px-3 bg-[#FAF9F3] hover:bg-[#EFECE0] border border-[#E2E0D0] hover:border-[#0B0B0B] rounded-full text-xs font-bold text-[#111111] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
            >
              <MicrosoftIcon />
              <span>{oauthBusy === 'azure' ? 'Redirecting...' : 'Microsoft'}</span>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <span className="border-t border-[#E2E0D0] w-full" />
          <span className="bg-white px-3 text-[10px] font-bold uppercase tracking-wider text-[#6E6C64] whitespace-nowrap">
            or with email
          </span>
          <span className="border-t border-[#E2E0D0] w-full" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {authAction === 'signup' && (
            <>
              <div>
                <label className="font-bold text-[#111111] block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Alex Morgan"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:bg-white focus:border-[#0B0B0B]"
                />
              </div>

              <div>
                <label className="font-bold text-[#111111] block mb-1">Workspace / Company Name</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Personal Finance"
                  className="w-full px-3.5 py-2.5 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:bg-white focus:border-[#0B0B0B]"
                />
              </div>
            </>
          )}

          <div>
            <label className="font-bold text-[#111111] block mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full px-3.5 py-2.5 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:bg-white focus:border-[#0B0B0B]"
            />
          </div>

          <div>
            <label className="font-bold text-[#111111] block mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 pr-10 bg-[#FAF9F3] border border-[#E2E0D0] rounded-xl focus:outline-none focus:bg-white focus:border-[#0B0B0B]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6C64] hover:text-[#111111] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || Boolean(oauthBusy)}
            className="w-full py-3 bg-[#0B0B0B] hover:bg-[#222220] text-white font-bold rounded-full flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <span>
              {loading
                ? 'Please wait...'
                : authAction === 'login'
                ? 'Sign In'
                : 'Create Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
