import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EventsPage } from '../src/pages/EventsPage';
import { eventService } from '../src/services/event.service';
import { renderPage } from './render';
import { makeEvent, pagination } from './fixtures';

jest.mock('../src/services/event.service');
const list = eventService.list as jest.MockedFunction<typeof eventService.list>;

const show = (route = '/events') => renderPage(<EventsPage />, { route, path: '/events' });

describe('EventsPage', () => {
  it('renders events with real data: name, venue, price and booking state', async () => {
    list.mockResolvedValue({
      events: [
        makeEvent({ id: 'a', name: 'Midnight Jazz', ticketPrice: '1499.00' }),
        makeEvent({ id: 'b', name: 'Sold Out Show', availableSeats: 0, totalSeats: 50 }),
        makeEvent({ id: 'c', name: 'Already Started', hasStarted: true }),
      ],
      pagination: pagination(3),
    });
    show();
    const jazz = await screen.findByRole('link', { name: /Midnight Jazz/ });
    expect(within(jazz).getByText(/₹1,499/)).toBeInTheDocument();
    expect(within(jazz).getByText(/Blue Hall/)).toBeInTheDocument();
    expect(
      within(screen.getByRole('link', { name: /Sold Out Show/ })).getByText('Sold out'),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('link', { name: /Already Started/ })).getByText('Event started'),
    ).toBeInTheDocument();
    expect(screen.getByText(/3 events on the programme/)).toBeInTheDocument();
  });

  it('applies the search term from the box to the API after a short pause', async () => {
    list.mockResolvedValue({ events: [makeEvent()], pagination: pagination(1) });
    show();
    await screen.findByRole('link', { name: /Midnight Jazz/ });
    await userEvent.type(screen.getByLabelText('Search events or venues'), 'rock');
    await waitFor(
      () => expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'rock', page: 1 })),
      { timeout: 2500 },
    );
  });

  it('filters by category and reflects it in the URL', async () => {
    list.mockResolvedValue({ events: [makeEvent()], pagination: pagination(1) });
    show();
    await screen.findByRole('link', { name: /Midnight Jazz/ });
    await userEvent.click(screen.getByRole('button', { name: 'Sports' }));
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ category: 'Sports' })),
    );
    expect(screen.getByTestId('location')).toHaveTextContent('category=Sports');
    expect(screen.getByRole('button', { name: 'Sports' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not lose a clicked filter when a pending search is applied afterwards (regression)', async () => {
    list.mockResolvedValue({ events: [makeEvent()], pagination: pagination(1) });
    show();
    await screen.findByRole('link', { name: /Midnight Jazz/ });
    await userEvent.type(screen.getByLabelText('Search events or venues'), 'rock');
    await userEvent.click(screen.getByRole('button', { name: 'Sports' })); // before the debounce fires
    await waitFor(
      () =>
        expect(list).toHaveBeenLastCalledWith(
          expect.objectContaining({ q: 'rock', category: 'Sports' }),
        ),
      { timeout: 2500 },
    );
    expect(screen.getByTestId('location')).toHaveTextContent(/category=Sports/);
    expect(screen.getByTestId('location')).toHaveTextContent(/q=rock/);
  });

  it('reads filters from the URL, including date and price range', async () => {
    list.mockResolvedValue({ events: [makeEvent()], pagination: pagination(1) });
    show('/events?date=2027-03-01&minPrice=100&maxPrice=900&sortBy=ticketPrice&order=desc');
    await waitFor(() =>
      expect(list).toHaveBeenCalledWith(
        expect.objectContaining({
          date: '2027-03-01',
          minPrice: '100',
          maxPrice: '900',
          sortBy: 'ticketPrice',
          order: 'desc',
        }),
      ),
    );
    expect(screen.getByLabelText('On this date')).toHaveValue('2027-03-01');
    expect(screen.getByLabelText('Min')).toHaveValue(100);
  });

  it('shows an empty state with a way to clear filters', async () => {
    list.mockResolvedValue({ events: [], pagination: pagination(0) });
    show('/events?category=Comedy');
    expect(await screen.findByText('Nothing matches those filters')).toBeInTheDocument();
    list.mockResolvedValue({ events: [makeEvent()], pagination: pagination(1) });
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    await waitFor(() => expect(screen.getByTestId('location')).not.toHaveTextContent('category'));
  });

  it('shows a friendly error and retries', async () => {
    list.mockRejectedValueOnce(new Error('network'));
    show();
    expect(await screen.findByRole('alert')).toHaveTextContent(/something went wrong/i);
    list.mockResolvedValue({ events: [makeEvent()], pagination: pagination(1) });
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: /Midnight Jazz/ })).toBeInTheDocument();
  });

  it('paginates', async () => {
    list.mockResolvedValue({
      events: [makeEvent()],
      pagination: pagination(30, { hasNextPage: true, totalPages: 3 }),
    });
    show();
    await screen.findByRole('link', { name: /Midnight Jazz/ });
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 })),
    );
  });
});
