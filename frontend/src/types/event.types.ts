export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  imageUrl: string | null;
  eventDateTime: string;
  /** Exact decimal string, e.g. "1499.00" */
  ticketPrice: string;
  totalSeats: number;
  availableSeats: number;
  bookedSeats: number;
  isSoldOut: boolean;
  hasStarted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface EventFilters {
  q?: string;
  category?: string;
  date?: string;
  minPrice?: string;
  maxPrice?: string;
  sortBy?: 'eventDateTime' | 'ticketPrice' | 'name';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
  includePast?: boolean;
}

export interface EventListResult {
  events: EventItem[];
  pagination: Pagination;
}

export interface EventInput {
  eventCode: string;
  name: string;
  description: string;
  venue: string;
  category: string;
  imageUrl?: string | null;
  eventDateTime: string;
  ticketPrice: string;
  totalSeats: number;
}

export interface EventStats {
  eventId: string;
  totalSeats: number;
  availableSeats: number;
  bookedSeats: number;
  confirmedBookings: number;
  cancelledBookings: number;
  ticketsSold: number;
  revenue: string;
  occupancyPercent: number;
}

export interface AdminOverview {
  totals: {
    events: number;
    upcomingEvents: number;
    users: number;
    confirmedBookings: number;
    cancelledBookings: number;
    ticketsSold: number;
    revenue: string;
  };
  topEvents: { eventId: string; name: string; ticketsSold: number; revenue: string }[];
  recentBookings: {
    id: string;
    bookingReference: string;
    userName: string;
    eventName: string;
    tickets: number;
    totalPrice: string;
    status: 'CONFIRMED' | 'CANCELLED';
    bookingDate: string;
  }[];
}

export const CATEGORIES = [
  'Music',
  'Technology',
  'Food',
  'Art',
  'Sports',
  'Comedy',
  'Theatre',
  'Wellness',
] as const;
