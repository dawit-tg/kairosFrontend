import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, UserPlus, LogOut } from 'lucide-react';
import RegisterPage from './pages/RegisterPage.jsx';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAdminLoggedIn = Boolean(localStorage.getItem('kairos_admin_token'));

  const handleLogout = () => {
    localStorage.removeItem('kairos_admin_token');
    localStorage.removeItem('kairos_admin_email');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950/60 to-slate-950 text-slate-100">
      <nav className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/20">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight tracking-wide text-white">KAIROS</p>
              <p className="text-[11px] text-slate-400">Woldia University Fellowship</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/" className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${pathname === '/' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Register</span>
            </Link>
            <Link to={isAdminLoggedIn ? '/admin' : '/admin/login'} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${pathname.startsWith('/admin') ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
            {isAdminLoggedIn && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:bg-rose-500/20 hover:text-rose-300"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Routes>
          <Route path="/" element={<RegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
    </div>
  );
}
