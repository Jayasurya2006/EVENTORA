import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarRange, LayoutDashboard, LogOut } from 'lucide-react';
import { TicketMark } from '../components/layout/Wordmark';
import { useAuth } from '../hooks/useAuth';

const item = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-white/65 hover:bg-white/5 hover:text-white'}`;

/** The back office has its own identity: light "paper" surfaces and a deep navy rail. */
export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="theme-admin min-h-dvh bg-bg text-fg md:grid md:grid-cols-[15rem_1fr]">
      <aside className="bg-[#0a1020] text-white md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <div className="flex items-center justify-between px-4 py-4 md:block md:px-5 md:py-6">
          <div className="flex items-center gap-2.5">
            <TicketMark />
            <div className="leading-tight">
              <div className="font-display text-base font-bold tracking-[-0.03em]">EVENTORA</div>
              <div className="text-xs text-white/60">Back office</div>
            </div>
          </div>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:pb-0"
        >
          <NavLink to="/admin" end className={item}>
            <LayoutDashboard className="size-4" aria-hidden /> Overview
          </NavLink>
          <NavLink to="/admin/events" className={item}>
            <CalendarRange className="size-4" aria-hidden /> Events
          </NavLink>
          <NavLink to="/" className={`${item({ isActive: false })} md:mt-auto`}>
            <ArrowLeft className="size-4" aria-hidden /> Back to site
          </NavLink>
        </nav>
        <div className="hidden border-t border-white/10 p-4 md:block">
          <p className="truncate text-sm font-medium">{user?.fullName}</p>
          <p className="truncate text-xs text-white/60">{user?.email}</p>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="mt-3 inline-flex items-center gap-2 text-sm text-white/70 hover:text-white"
          >
            <LogOut className="size-4" aria-hidden /> Sign out
          </button>
        </div>
      </aside>
      <main id="main" className="min-w-0 px-4 py-6 sm:px-8 md:py-10">
        <Outlet />
      </main>
    </div>
  );
}
