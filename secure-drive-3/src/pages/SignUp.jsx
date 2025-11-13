import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import apiClient from '../utils/apiClient.js';

const highlights = [
  'Unlimited folder creation with zero gas fees',
  'Verifiable storage proofs via Ethereum events',
  'End-to-end encryption before hitting IPFS',
];

const SignUp = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    password: '',
    walletAddress: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    void submitForm();
  };

  const submitForm = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const payload = await apiClient('/api/auth/signup', {
        method: 'POST',
        body: formValues,
      });
      login(payload);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(
        err?.payload?.message || err.message || 'Unable to sign up. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="grid gap-8 rounded-[32px] border border-white/10 bg-slate-950/50 p-10 shadow-2xl shadow-sd-secondary/10 backdrop-blur-xl lg:grid-cols-[0.95fr_1.05fr]">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-sd-secondary/20 via-sd-secondary/10 to-sd-primary/20 p-8 text-slate-100 shadow-xl shadow-sd-secondary/30">
        <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest">
          Build on-chain trust
        </span>
        <h1 className="mt-5 text-3xl font-semibold text-white">
          Create your Secure Drive passport
        </h1>
        <p className="mt-3 text-sm text-slate-100/80">
          Join founders, analysts, and legal teams who rely on provable storage receipts, IPFS
          persistence, and wallet-based authentication to share sensitive documents without
          centralized lock-in.
        </p>

        <ul className="mt-8 space-y-4 text-sm">
          {highlights.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <span className="mt-1 inline-flex h-2.5 w-2.5 flex-shrink-0 rounded-full bg-white shadow-lg shadow-white/40" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 grid grid-cols-2 gap-4 text-xs text-slate-100/80">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
            <p className="text-2xl font-semibold text-white">3x</p>
            <p className="mt-1">Faster audit prep using blockchain metadata</p>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 p-4">
            <p className="text-2xl font-semibold text-white">99.99%</p>
            <p className="mt-1">Reliability with redundant IPFS pinning</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-900/80 p-8 shadow-lg shadow-sd-secondary/5">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-slate-200">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formValues.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white shadow-inner shadow-black/20 placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/40"
              />
            </div>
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
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white shadow-inner shadow-black/20 placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/40"
              />
            </div>
            <div>
              <label htmlFor="walletAddress" className="block text-sm font-medium text-slate-200">
                Wallet address (optional)
              </label>
              <input
                id="walletAddress"
                name="walletAddress"
                type="text"
                value={formValues.walletAddress}
                onChange={handleChange}
                placeholder="0x..."
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white shadow-inner shadow-black/20 placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/40"
              />
            </div>
            <div className="sm:col-span-2">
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
                placeholder="********"
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white shadow-inner shadow-black/20 placeholder:text-slate-500 focus:border-sd-secondary focus:outline-none focus:ring-2 focus:ring-sd-secondary/40"
              />
            </div>
          </div>

          {error ? <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p> : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-gradient-to-r from-sd-secondary to-sd-primary px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sd-secondary/30 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Secure Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <Link to="/signin" className="font-semibold text-sd-secondary hover:text-sd-primary">
            Sign in →
          </Link>
        </p>
      </div>
    </section>
  );
};

export default SignUp;

