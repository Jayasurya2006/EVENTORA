import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MyBookingsPage } from '../src/pages/MyBookingsPage';
import { PassportTicket } from '../src/components/bookings/PassportTicket';
import { bookingService } from '../src/services/booking.service';
import { makeAuth, renderPage } from './render';
import { makeBooking, makeUser, pagination } from './fixtures';
import { render } from '@testing-library/react';

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.mock('../src/services/booking.service');
const mine = bookingService.mine as jest.MockedFunction<typeof bookingService.mine>;
const cancel = bookingService.cancel as jest.MockedFunction<typeof bookingService.cancel>;

const show = () =>
  renderPage(<MyBookingsPage />, {
    route: '/bookings',
    path: '/bookings',
    auth: makeAuth(makeUser()),
  });
const past = (o = {}) =>
  makeBooking({
    id: 'old',
    canCancel: false,
    event: {
      ...makeBooking().event,
      name: 'Old Gig',
      eventDateTime: new Date(Date.now() - 86_400_000).toISOString(),
    },
    ...o,
  });

describe('MyBookingsPage', () => {
  it('lists upcoming bookings with reference, quantity and total', async () => {
    mine.mockResolvedValue({ bookings: [makeBooking()], pagination: pagination(1) });
    show();
    const row = (await screen.findByRole('heading', { name: 'Midnight Jazz' })).closest(
      'li',
    ) as HTMLElement;
    expect(within(row).getByText('EVT-ABCDEFGH12')).toBeInTheDocument();
    expect(within(row).getByText(/2 tickets, ₹3,000 total/)).toBeInTheDocument();
    expect(within(row).getByRole('link', { name: 'View ticket' })).toHaveAttribute(
      'href',
      '/bookings/bk-1',
    );
  });

  it('asks for confirmation before cancelling, then cancels exactly that booking', async () => {
    mine.mockResolvedValue({ bookings: [makeBooking()], pagination: pagination(1) });
    cancel.mockResolvedValue(makeBooking({ status: 'CANCELLED', canCancel: false }));
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    const dialog = screen.getByRole('dialog', { name: 'Cancel this booking?' });
    expect(dialog).toHaveTextContent('EVT-ABCDEFGH12');
    expect(cancel).not.toHaveBeenCalled(); // nothing happens until confirmed
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel booking' }));
    await waitFor(() => expect(cancel).toHaveBeenCalledWith('bk-1'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('can back out of the confirmation without cancelling', async () => {
    mine.mockResolvedValue({ bookings: [makeBooking()], pagination: pagination(1) });
    show();
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep booking' }));
    expect(cancel).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('moves cancelled and past bookings to their own tab without a cancel button', async () => {
    mine.mockResolvedValue({
      bookings: [makeBooking({ id: 'c1', status: 'CANCELLED', canCancel: false }), past()],
      pagination: pagination(2),
    });
    show();
    expect(await screen.findByText('No upcoming tickets')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: /Past and cancelled/ }));
    expect(screen.getByText('Old Gig')).toBeInTheDocument();
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument();
  });

  it('has an empty state that points to events', async () => {
    mine.mockResolvedValue({ bookings: [], pagination: pagination(0) });
    show();
    expect(await screen.findByRole('link', { name: 'Find an event' })).toHaveAttribute(
      'href',
      '/events',
    );
  });
});

describe('PassportTicket (Event Passport)', () => {
  it('shows real booking data and a QR code for a confirmed ticket', () => {
    const { container } = render(<PassportTicket booking={makeBooking()} holderName="Asha Rao" />);
    expect(screen.getByRole('heading', { name: 'Midnight Jazz' })).toBeInTheDocument();
    expect(screen.getByText('EVT-ABCDEFGH12')).toBeInTheDocument();
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByText('2 people')).toBeInTheDocument();
    expect(screen.getByText('₹3,000')).toBeInTheDocument();
    expect(container.querySelector('svg title')).toHaveTextContent(
      'QR code for booking EVT-ABCDEFGH12',
    );
  });

  it('invalidates a cancelled ticket: no QR code, clearly marked', () => {
    const { container } = render(
      <PassportTicket booking={makeBooking({ status: 'CANCELLED', canCancel: false })} />,
    );
    expect(screen.getByText(/no longer valid/i)).toBeInTheDocument();
    expect(container.querySelector('svg title')).toBeNull();
  });
});
