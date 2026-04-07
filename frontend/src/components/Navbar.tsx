import { NavLink } from 'react-router-dom';

export default function Navbar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-400 hover:text-white hover:bg-gray-700'
    }`;

  return (
    <header className="bg-gray-900 border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-white">Monitor</span>
          <span className="text-xl font-bold text-blue-400">Financiero</span>
        </div>
        <nav className="flex gap-1">
          <NavLink to="/" end className={linkClass}>Dashboard</NavLink>
          <NavLink to="/history" className={linkClass}>Historial</NavLink>
          <NavLink to="/alerts" className={linkClass}>Alertas</NavLink>
        </nav>
      </div>
    </header>
  );
}
