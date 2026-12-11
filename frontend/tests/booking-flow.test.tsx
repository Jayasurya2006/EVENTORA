import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { EventDetailsPage } from '../src/pages/EventDetailsPage';
import { eventService } from '../src/services/event.service';
import { bookingService } from '../src/services/booking.service';
import { makeAuth, renderPage } from './render';
import { makeBooking, makeEvent, makeUser } from './fixtures';

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.mock('../src/services/event.service');
jest.mock('../src/services/booking.service');
const getEvent = eventService.get as jest.MockedFunction<typeof eventService.get>;
const book = bookingService.book as jest.MockedFunction<typeof bookingService.book>;

const show = (auth = makeAuth(makeUser())) =>
  renderPage(<EventDetailsPage />, { route: '/events/evt-1', path: '/events/:id', auth });

describe('EventDetailsPage booking', () => {
  it('shows the event, remaining seats and the price', async () => {
    getEvent.mockResolvedValue(makeEvent({ totalSeats: 100, availableSeats: 42 }));
    show();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Midnight Jazz' }),
    ).toBeInTheDocument();
    expect(screen.getByText('42 of 100 seats left')).toBeInTheDocument();
    expect(screen.getByText('Blue Hall, Bengaluru')).toBeInTheDocument();
  });

  it('updates the exact total as the quantity changes and respects the limits', async () => {
    getEvent.mockResolvedValue(makeEvent({ ticketPrice: '1500.00', availableSeats: 3 }));
    show();
    await screen.findByText('Choose your tickets');
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹1,500');
    await userEvent.click(screen.getByRole('button', { name: 'Add one ticket' }));
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹3,000');
    await userEvent.click(screen.getByRole('button', { name: 'Add one ticket' }));
    expect(screen.getByRole('button', { name: 'Add one ticket' })).toBeDisabled(); // only 3 seats left
    expect(screen.getByRole('button', { name: 'Book 3 tickets' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Remove one ticket' }));
    await userEvent.click(screen.getByRole('button', { name: 'Remove one ticket' }));
    expect(screen.getByRole('button', { name: 'Remove one ticket' })).toBeDisabled(); // minimum 1
  });

  it('books the chosen quantity, then opens the new ticket', async () => {
    getEvent.mockResolvedValue(makeEvent());
    book.mockResolvedValue(makeBooking({ id: 'bk-99' }));
    show();
    await screen.findByText('Choose your tickets');
    await userEvent.click(screen.getByRole('button', { name: 'Add one ticket' }));
    await userEvent.click(screen.getByRole('button', { name: 'Book 2 tickets' }));
    await waitFor(() => expect(book).toHaveBeenCalledWith('evt-1', 2));
    await waitFor(() =>
      expect(screen.getByTestId('location')).toHaveTextContent('/bookings/bk-99'),
    );
  });

  it('prevents duplicate submissions while the request is running', async () => {
    getEvent.mockResolvedValue(makeEvent());
    let finish!: (b: ReturnType<typeof makeBooking>) => void;
    book.mockReturnValue(new Promise((r) => (finish = r)));
    show();
    await screen.findByText('Choose your tickets');
    const button = screen.getByRole('button', { name: 'Book 1 ticket' });
    await userEvent.click(button);
    await waitFor(() => expect(screen.getByRole('button', { name: /^Booking/ })).toBeDisabled());
    await userEvent.click(screen.getByRole('button', { name: /^Booking/ }));
    expect(book).toHaveBeenCalledTimes(1);
    finish(makeBooking({ id: 'bk-7' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/bookings/bk-7'));
  });

  it('explains why a booking failed and stays on the page', async () => {
    getEvent.mockResolvedValue(makeEvent());
    book.mockRejectedValue(
      new AxiosError('x', 'E', undefined, undefined, {
        status: 409,
        data: {
          success: false,
          error: { code: 'INSUFFICIENT_SEATS', message: 'Only 1 seat(s) remaining' },
        },
        statusText: '',
        headers: {},
        config: {} as never,
      }),
    );
    show();
    await screen.findByText('Choose your tickets');
    await userEvent.click(screen.getByRole('button', { name: 'Book 1 ticket' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat(s) remaining');
    expect(screen.getByTestId('location')).toHaveTextContent('/events/evt-1');
  });

  it('disables booking for a sold-out event', async () => {
    getEvent.mockResolvedValue(makeEvent({ totalSeats: 50, availableSeats: 0, isSoldOut: true }));
    show();
    const btn = await screen.findByRole('button', { name: 'Sold out' });
    expect(btn).toBeDisabled();
    expect(screen.queryByRole('group', { name: /tickets/i })).not.toBeInTheDocument();
  });

  it('disables booking for an event that has started', async () => {
    getEvent.mockResolvedValue(makeEvent({ hasStarted: true }));
    show();
    expect(await screen.findByRole('button', { name: 'Booking closed' })).toBeDisabled();
    expect(screen.getByText(/has started/i, { selector: '[role=status]' })).toBeInTheDocument();
  });

  it('asks signed-out visitors to sign in instead of booking', async () => {
    getEvent.mockResolvedValue(makeEvent());
    show(makeAuth(null));
    const link = await screen.findByRole('link', { name: 'Sign in to book' });
    expect(link).toHaveAttribute('href', '/login');
    expect(book).not.toHaveBeenCalled();
  });

  it('shows a not-found state for an unknown event', async () => {
    getEvent.mockRejectedValue(
      new AxiosError('x', 'E', undefined, undefined, {
        status: 404,
        data: {},
        statusText: '',
        headers: {},
        config: {} as never,
      }),
    );
    show();
    expect(await screen.findByText('We could not find that event')).toBeInTheDocument();
  });
});
