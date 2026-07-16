import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ darkMode, setDarkMode }) {
  const { user, logout } = useAuth();

  return (
    <header className={darkMode ? 'border-b border-slate-800 bg-slate-900/90' : 'border-b border-slate-200 bg-white/90'}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <Link to="/" className="text-lg font-semibold">AI Health Report Translator</Link>
        <div className="flex items-center gap-3">
          <button onClick={() => setDarkMode(!darkMode)} className="rounded-full border px-3 py-2 text-sm">
            {darkMode ? '☀️' : '🌙'}
          </button>
          {user ? (
            <button onClick={logout} className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950">Logout</button>
          ) : (
            <Link to="/login" className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950">Login</Link>
          )}
        </div>
      </div>
    </header>
  );
}
