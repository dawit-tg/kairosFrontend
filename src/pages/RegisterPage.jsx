import { useState } from 'react';
import { CheckCircle2, AlertCircle, User, Layers, Phone, Sparkles } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const BATCH_OPTIONS = ['1st Year (Freshman)', '2nd Year', '3rd Year', '4th Year', '5th Year', 'GC / Graduating Class'];

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName: '', batch: '', phoneNumber: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message || 'Registration failed.');
      setSuccess(`Welcome, ${data.fullName}! You are registered for Kairos Training.`);
      setForm({ fullName: '', batch: '', phoneNumber: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-medium text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          Woldia University Fellowship
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Kairos Training Registration</h1>
        <p className="mt-2 text-sm text-slate-400">Fill out the form below to reserve your seat in the upcoming Kairos training.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        {success && <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-300"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><span>{success}</span></div>}
        {error && <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-sm text-rose-300"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /><span>{error}</span></div>}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Full Name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input type="text" required placeholder="e.g. Abebe Kebede" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20" />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Batch</label>
          <div className="relative">
            <Layers className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <select required value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} className="w-full appearance-none rounded-xl border border-white/10 bg-slate-900/70 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20">
              <option value="" disabled className="bg-slate-900">Select your batch</option>
              {BATCH_OPTIONS.map((b) => <option key={b} value={b} className="bg-slate-900">{b}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-200">Phone Number</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input type="tel" required placeholder="e.g. 0911223344" value={form.phoneNumber} onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20" />
          </div>
        </div>
        <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? 'Submitting...' : 'Complete Registration'}
        </button>
      </form>

      <footer className="mt-8 text-center text-xs text-slate-500">
        prepared by deva tilahun
      </footer>
    </div>
  );
}
