import { NavLink } from 'react-router-dom';

const links = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/upload', label: 'Upload' },
  { to: '/history', label: 'History' },
  { to: '/chat', label: 'AI Chat' },
  { to: '/profile', label: 'Profile' },
];

export default function Sidebar({ darkMode }) {
  return (
    <aside className={darkMode ? 'w-full border-b border-slate-800 bg-slate-900/80 p-4 lg:w-64 lg:border-b-0 lg:border-r' : 'w-full border-b border-slate-200 bg-white/80 p-4 lg:w-64 lg:border-b-0 lg:border-r'}>
      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) => `rounded-xl px-4 py-3 text-sm font-medium transition ${isActive ? 'bg-cyan-500 text-slate-950' : 'hover:bg-slate-800'}`}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
