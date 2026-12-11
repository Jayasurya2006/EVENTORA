import { Link } from 'react-router-dom';
import { Wordmark } from './Wordmark';

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-page flex flex-col gap-8 py-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-xs text-sm text-dim">Every Event. One Seamless Experience.</p>
        </div>
        <nav aria-label="Footer" className="flex gap-6 text-sm text-dim">
          <Link className="hover:text-fg" to="/events">
            Discover events
          </Link>
          <Link className="hover:text-fg" to="/bookings">
            My tickets
          </Link>
          <Link className="hover:text-fg" to="/login">
            Sign in
          </Link>
        </nav>
      </div>
    </footer>
  );
}
