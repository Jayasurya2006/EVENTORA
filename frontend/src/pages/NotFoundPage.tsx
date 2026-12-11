import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/common/States';
import { buttonClasses } from '../components/common/Button';

export function NotFoundPage() {
  return (
    <div className="container-page">
      <EmptyState
        icon={<Compass className="size-6" aria-hidden />}
        title="This page is not on the programme"
        message="The link may be broken, or the page may have been removed."
        action={
          <Link to="/events" className={buttonClasses('primary')}>
            Browse events
          </Link>
        }
      />
    </div>
  );
}
