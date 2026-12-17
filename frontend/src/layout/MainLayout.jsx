import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-reef text-white' : 'text-slate-700 hover:bg-slate-200'
    }`;

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 md:px-8">
      <header className="rounded-2xl border border-slate-200 bg-white/90 p-4 shadow-soft backdrop-blur">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-reef">Shitaks Platform</p>
            <h1 className="text-2xl font-bold text-ink md:text-3xl">Operations Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-slate-600">
              {user?.name || user?.email || 'User'}
              {' '}
              <span className="rounded bg-slate-100 px-2 py-1 text-xs uppercase tracking-wide">
                {user?.role || 'customer'}
              </span>
            </p>
            <button
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700"
              onClick={handleLogout}
              type="button"
            >
              Logout
            </button>
          </div>
        </div>
        <nav className="mt-4 flex flex-wrap gap-2">
          <NavLink className={linkClass} to="/dashboard/overview">
            Overview
          </NavLink>
          <NavLink className={linkClass} to="/dashboard/categories">
            Categories
          </NavLink>
          <NavLink className={linkClass} to="/dashboard/products">
            Products
          </NavLink>
          <NavLink className={linkClass} to="/dashboard/orders">
            Orders
          </NavLink>
          <NavLink className={linkClass} to="/dashboard/queue">
            Queue Console
          </NavLink>
        </nav>
      </header>

      <section className="mt-6">
        <Outlet />
      </section>
    </div>
  );
}

export default MainLayout;
