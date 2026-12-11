import type { ReactNode } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { EmptyState, Spinner } from '../components/common/States';
import { buttonClasses } from '../components/common/Button';

/**
 * Wraps the back office. This is a UX guard only: every admin API call is
 * independently authorised on the server, so editing this file grants nothing.
 */
export function AdminRoute({ children }: { children: ReactNode }) {
  const { status, isAdmin } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <Spinner label="Checking your session" />;
  if (status === 'anonymous')
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) {
    return (
      <EmptyState
        icon={<ShieldAlert className="size-6" aria-hidden />}
        title="Admins only"
        message="Your account does not have access to the back office."
        action={
          <Link to="/" className={buttonClasses('secondary')}>
            Back to home
          </Link>
        }
      />
    );
  }
  return <>{children}</>;
}
