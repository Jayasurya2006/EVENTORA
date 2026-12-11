import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { eventService } from '../services/event.service';
import type { EventFilters, EventInput } from '../types/event.types';

export const eventKeys = {
  all: ['events'] as const,
  list: (f: EventFilters) => ['events', 'list', f] as const,
  detail: (id: string) => ['events', 'detail', id] as const,
  stats: (id: string) => ['events', 'stats', id] as const,
  overview: ['admin', 'overview'] as const,
};

export function useEvents(filters: EventFilters) {
  return useQuery({
    queryKey: eventKeys.list(filters),
    queryFn: () => eventService.list(filters),
    placeholderData: keepPreviousData, // no flash of empty content while paging/filtering
  });
}

export function useEvent(id: string | undefined) {
  return useQuery({
    queryKey: eventKeys.detail(id ?? ''),
    queryFn: () => eventService.get(id as string),
    enabled: Boolean(id),
  });
}

export function useEventStats(id: string | undefined) {
  return useQuery({
    queryKey: eventKeys.stats(id ?? ''),
    queryFn: () => eventService.stats(id as string),
    enabled: Boolean(id),
  });
}

export function useAdminOverview() {
  return useQuery({ queryKey: eventKeys.overview, queryFn: eventService.overview });
}

/** Admin mutations all invalidate the same caches so every screen stays in sync. */
export function useEventMutations() {
  const qc = useQueryClient();
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: eventKeys.all });
    void qc.invalidateQueries({ queryKey: eventKeys.overview });
  };
  return {
    create: useMutation({
      mutationFn: (i: EventInput) => eventService.create(i),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: Partial<EventInput> }) =>
        eventService.update(id, input),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => eventService.remove(id),
      onSuccess: refresh,
    }),
    addSeats: useMutation({
      mutationFn: ({ id, seats }: { id: string; seats: number }) =>
        eventService.addSeats(id, seats),
      onSuccess: refresh,
    }),
  };
}
