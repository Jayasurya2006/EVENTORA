import { api } from './api';
import type {
  AdminOverview,
  EventFilters,
  EventInput,
  EventItem,
  EventListResult,
  EventStats,
} from '../types/event.types';

function cleanParams(filters: EventFilters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== undefined && v !== '' && v !== false),
  );
}

export const eventService = {
  async list(filters: EventFilters = {}): Promise<EventListResult> {
    const res = await api.get('/events', { params: cleanParams(filters) });
    return { events: res.data.data.events, pagination: res.data.meta.pagination };
  },
  async get(id: string): Promise<EventItem> {
    return (await api.get(`/events/${id}`)).data.data.event;
  },
  async create(input: EventInput): Promise<EventItem> {
    return (await api.post('/events', input)).data.data.event;
  },
  async update(id: string, input: Partial<EventInput>): Promise<EventItem> {
    return (await api.put(`/events/${id}`, input)).data.data.event;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/events/${id}`);
  },
  async addSeats(id: string, seats: number): Promise<EventItem> {
    return (await api.post(`/events/${id}/add-seats`, { seats })).data.data.event;
  },
  async stats(id: string): Promise<EventStats> {
    return (await api.get(`/events/${id}/stats`)).data.data.stats;
  },
  async overview(): Promise<AdminOverview> {
    return (await api.get('/admin/overview')).data.data.overview;
  },
};
