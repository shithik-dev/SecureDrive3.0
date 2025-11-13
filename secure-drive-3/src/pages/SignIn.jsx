import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import apiClient from '../utils/apiClient.js';

const insights = [
  'AES-256 encryption with on-chain proofs',
  'Granular folder organization & audit logs',
  '1-click uploads to IPFS + Ethereum metadata',
];

const SignIn = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formValues, setFormValues] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    void submitForm();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const submitForm = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = await apiClient('/api/auth/login', {
        method: 'POST',
        body: formValues,
      });
      login(payload);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err?.payload?.message || err.message || 'Unable to sign in. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="grid gap-10 rounded-[32px] border border-white/10 bg-slate-950/50 p-10 shadow-2xl shadow-sd-primary/10 backdrop-blur-xl lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-8">
        <div>
          <span className="inline-flex items-center rounded-full bg-sd-secondary/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-sd-secondary">
            Welcome to Secure Drive
          </span>
          <h1 className="mt-4 text-3xl font-semibold text-white">
            Log back in to your decentralized vault
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Continue managing encrypted documents, collaborate with trusted wallets, and anchor
            every revision on Ethereum for tamper-proof auditing.
          </p>
        </div>

        <ul className="space-y-3 text-sm text-slate-300">
          {insights.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span className="mt-1 inline-flex h-2.5 w-2.5 rounded-full bg-gradient-to-br from-sd-secondary to-sd-primary shadow-lg shadow-sd-secondary/60" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-lg shadow-sd-primary/5">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-200">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formValues.email}
              onChange={handleChange}
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white shadow-inner shadow-black/20 placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/50"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-200">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formValues.password}
              onChange={handleChange}
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white shadow-inner shadow-black/20 placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/50"
              placeholder="********"
            />
          </div>

          {error ? <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gradient-to-r from-sd-secondary to-sd-primary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sd-primary/20 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Signing In...' : 'Secure Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-semibold text-sd-secondary hover:text-sd-primary">
            Create one now →
          </Link>
        </p>
      </div>
    </section>
  );
};

export default SignIn;

