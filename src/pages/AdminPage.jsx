import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Layers, Search, Trash2, Download, RefreshCw } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function AdminPage() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, byBatch: [] });
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('kairos_admin_token')) {
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (batchFilter !== 'all') params.append('batch', batchFilter);
      const [listRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/registrations?${params.toString()}`),
        fetch(`${API_URL}/api/registrations/stats`),
      ]);
      if (!listRes.ok || !statsRes.ok) throw new Error('Could not load data from the server.');
      setStudents(await listRes.json());
      setStats(await statsRes.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, batchFilter]);

  useEffect(() => {
    if (localStorage.getItem('kairos_admin_token')) {
      fetchData();
    }
  }, [fetchData]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove ${name} from registrations?`)) return;
    try {
      const res = await fetch(`${API_URL}/api/registrations/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete record.');
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Full Name', 'Batch', 'Phone Number', 'Registered At'];
    const rows = students.map((s) => [s.id, `"${s.fullName.replace(/"/g, '""')}"`, `"${s.batch}"`, `"${s.phoneNumber}"`, `"${new Date(s.createdAt).toLocaleString()}"`]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kairos-registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const adminEmail = localStorage.getItem('kairos_admin_email');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">Admin Dashboard</h1>
          <p className="text-sm text-slate-400">
            Manage students registered for Kairos Training{adminEmail ? ` • ${adminEmail}` : ''}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={fetchData} className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button onClick={handleExportCsv} disabled={students.length === 0} className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-sm font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-lg">
          <div className="flex items-center justify-between"><span className="text-sm text-slate-400">Total Registered</span><Users className="h-5 w-5 text-amber-400" /></div>
          <p className="mt-2 text-3xl font-extrabold text-white">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-lg">
          <div className="flex items-center justify-between"><span className="text-sm text-slate-400">Active Batches</span><Layers className="h-5 w-5 text-indigo-400" /></div>
          <p className="mt-2 text-3xl font-extrabold text-white">{stats.byBatch.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-lg">
          <span className="text-sm text-slate-400">Top Batch</span>
          <p className="mt-2 truncate text-xl font-bold text-white">{stats.byBatch[0] ? `${stats.byBatch[0].batch} (${stats.byBatch[0].count})` : '—'}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input type="text" placeholder="Search by full name or phone number..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-amber-400" />
        </div>
        <select value={batchFilter} onChange={(e) => setBatchFilter(e.target.value)} className="rounded-xl border border-white/10 bg-slate-900/70 px-4 py-2.5 text-sm text-white outline-none focus:border-amber-400">
          <option value="all" className="bg-slate-900">All Batches</option>
          {stats.byBatch.map((b) => <option key={b.batch} value={b.batch} className="bg-slate-900">{b.batch} ({b.count})</option>)}
        </select>
      </div>
      {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">{error}</div>}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 backdrop-blur-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-slate-900/60 text-xs uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Full Name</th>
                <th className="px-5 py-3.5">Batch</th>
                <th className="px-5 py-3.5">Phone Number</th>
                <th className="px-5 py-3.5">Registered</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">Loading registrations...</td></tr>
              ) : students.length === 0 ? (
                <tr><td colSpan="6" className="px-5 py-10 text-center text-slate-400">No registered students found.</td></tr>
              ) : (
                students.map((student, idx) => (
                  <tr key={student.id} className="transition hover:bg-white/5">
                    <td className="px-5 py-3.5 text-slate-400">{idx + 1}</td>
                    <td className="px-5 py-3.5 font-medium text-white">{student.fullName}</td>
                    <td className="px-5 py-3.5"><span className="rounded-full bg-indigo-500/20 px-2.5 py-1 text-xs font-medium text-indigo-300">{student.batch}</span></td>
                    <td className="px-5 py-3.5 font-mono text-slate-300">{student.phoneNumber}</td>
                    <td className="px-5 py-3.5 text-slate-400">{new Date(student.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button onClick={() => handleDelete(student.id, student.fullName)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-400" title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
