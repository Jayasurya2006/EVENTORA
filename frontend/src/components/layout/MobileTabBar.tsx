import { NavLink, useNavigate } from 'react-router-dom';
import { Compass, Home, LayoutDashboard, LogIn, LogOut, Ticket } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const tab = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs ${isActive ? 'text-accent' : 'text-mute'}`;

/** Thumb-reach navigation, designed for phones only (hidden from md up). */
export function MobileTabBar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <NavLink to="/" end className={tab}>
        <Home className="size-5" aria-hidden /> Home
      </NavLink>
      <NavLink to="/events" className={tab}>
        <Compass className="size-5" aria-hidden /> Discover
      </NavLink>
      {user && (
        <NavLink to="/bookings" className={tab}>
          <Ticket className="size-5" aria-hidden /> Tickets
        </NavLink>
      )}
      {isAdmin && (
        <NavLink to="/admin" className={tab}>
          <LayoutDashboard className="size-5" aria-hidden /> Admin
        </NavLink>
      )}
      {user ? (
        <button
          className="flex flex-1 flex-col items-center gap-1 py-2.5 text-xs text-mute"
          onClick={() => {
            logout();
            navigate('/');
          }}
        >
          <LogOut className="size-5" aria-hidden /> Sign out
        </button>
      ) : (
        <NavLink to="/login" className={tab}>
          <LogIn className="size-5" aria-hidden /> Sign in
        </NavLink>
      )}
    </nav>
  );
}
