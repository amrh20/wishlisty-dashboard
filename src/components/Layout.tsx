import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from './Button';

const items = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/users', label: 'Users' },
  { to: '/reports', label: 'Reports' },
  { to: '/health', label: 'Health' },
];

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="flex h-full">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2 px-4 py-4 border-b border-slate-200">
          <div className="h-8 w-8 rounded-md bg-brand-600 grid place-items-center text-white font-semibold">
            W
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight">Wish Listy</div>
            <div className="text-xs text-slate-500 leading-tight">Admin</div>
          </div>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-200 p-3 text-xs text-slate-500">
          <div className="font-medium text-slate-700 truncate">{user?.fullName}</div>
          <div className="truncate">{user?.email || user?.username}</div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4">
          <div className="flex md:hidden items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-brand-600 grid place-items-center text-white font-semibold text-sm">
              W
            </div>
            <span className="text-sm font-semibold">Admin</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-slate-500">{user?.email || user?.username}</span>
            <Button variant="secondary" onClick={() => void logout()}>
              Sign out
            </Button>
          </div>
        </header>

        {/* Mobile nav strip */}
        <nav className="flex md:hidden gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded px-2 py-1 text-xs font-medium ${
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex-1 overflow-auto bg-slate-50 p-4 md:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
