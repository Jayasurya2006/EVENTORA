import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { Wordmark } from './Wordmark';
import { useAuth } from '../../hooks/useAuth';
import { buttonClasses } from '../common/Button';

const link = ({ isActive }: { isActive: boolean }) =>
  `relative py-5 text-[0.95rem] transition-colors ${isActive ? 'text-fg after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent' : 'text-dim hover:text-fg'}`;

export function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-10">
          <Wordmark />
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            <NavLink to="/events" className={link}>
              Discover
            </NavLink>
            {user && (
              <NavLink to="/bookings" className={link}>
                My tickets
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={link}>
                Admin
              </NavLink>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              <span className="mr-2 hidden text-sm text-dim lg:inline">{user.fullName}</span>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className={`${buttonClasses('ghost', 'sm')} hidden md:inline-flex`}
              >
                <LogOut className="size-4" aria-hidden /> Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={buttonClasses('ghost', 'sm')}>
                Sign in
              </NavLink>
              <NavLink
                to="/register"
                className={`${buttonClasses('primary', 'sm')} hidden sm:inline-flex`}
              >
                Create account
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
