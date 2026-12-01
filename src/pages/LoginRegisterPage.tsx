import { Wrench } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { name: 'Juan Dela Cruz (Manila)', email: 'juan@motoparts.ph' },
  { name: 'Marco Santos (Cebu)', email: 'marco@motoparts.ph' },
  { name: 'Carlo Mendoza (QC)', email: 'carlo@motoparts.ph' },
];

export function LoginRegisterPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectTarget = (location.state as { from?: string } | null)?.from || '/';

  const [mode, setMode] = useState<'login' | 'register'>(() =>
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );

  useEffect(() => {
    if (searchParams.get('mode') === 'register') {
      setMode('register');
    }
  }, [searchParams]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login' ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Authentication failed.');
        return;
      }

      await setSession(json.user, json.token);
      navigate(redirectTarget, { replace: true });
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-[#171A21] border border-[#252A36] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-amber-500/15 text-amber-400 mb-1">
            <Wrench className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl font-bold text-zinc-100">
            {mode === 'login' ? 'Sign In to MotoParts Hub' : 'Create Your Rider Account'}
          </h1>
          <p className="text-xs text-zinc-400">
            {redirectTarget === '/checkout'
              ? 'Sign in or register an account to proceed to checkout with your saved cart.'
              : 'One account lets you both buy verified parts and sell your own listings.'}
          </p>
        </div>

        {/* Mode Toggle */}
        <div role="tablist" aria-label="Account action" className="grid grid-cols-2 p-1 bg-[#0F1115] border border-[#252A36] rounded-lg">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'login' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              mode === 'register' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Full Name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Juan Dela Cruz"
                className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rider@motoparts.ph"
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-xs font-medium text-zinc-300 mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full bg-[#0F1115] border border-[#2B3140] rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to Account'
              : 'Create Account'}
          </button>
        </form>

        {/* Demo Quick-Fill Helper for School Demo */}
        {mode === 'login' && (
          <div className="pt-4 border-t border-[#252A36] space-y-2.5">
            <p className="text-xs font-semibold text-zinc-300">
              Demo Accounts (Password: <span className="font-mono-num text-amber-400">demo1234</span>)
            </p>
            <div className="grid grid-cols-1 gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword('demo1234');
                    setError('');
                  }}
                  className="flex items-center justify-between px-3 py-2 text-xs bg-[#12151B] hover:bg-[#1E222B] border border-[#252A36] rounded-lg text-zinc-300 transition-colors cursor-pointer"
                >
                  <span>{acc.name}</span>
                  <span className="font-mono-num text-zinc-400">{acc.email}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
