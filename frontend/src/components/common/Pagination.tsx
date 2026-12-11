import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Pagination as PaginationMeta } from '../../types/event.types';

export function Pagination({
  pagination,
  onPage,
}: {
  pagination: PaginationMeta;
  onPage: (page: number) => void;
}) {
  if (pagination.totalPages <= 1) return null;
  const btn =
    'inline-flex h-10 items-center gap-1 rounded-sm border border-line px-3 text-sm hover:bg-raised disabled:cursor-not-allowed disabled:opacity-40';
  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-between gap-4">
      <button
        className={btn}
        disabled={!pagination.hasPreviousPage}
        onClick={() => onPage(pagination.page - 1)}
      >
        <ChevronLeft className="size-4" aria-hidden /> Previous
      </button>
      <p className="text-sm text-dim" aria-live="polite">
        Page {pagination.page} of {pagination.totalPages}
      </p>
      <button
        className={btn}
        disabled={!pagination.hasNextPage}
        onClick={() => onPage(pagination.page + 1)}
      >
        Next <ChevronRight className="size-4" aria-hidden />
      </button>
    </nav>
  );
}
