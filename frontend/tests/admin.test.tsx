import { screen, waitFor, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { toast } from 'sonner';
import { AdminRoute } from '../src/routes/AdminRoute';
import { ManageEventsPage } from '../src/pages/ManageEventsPage';
import { eventService } from '../src/services/event.service';
import { makeAuth, renderPage } from './render';
import { makeEvent, makeUser, pagination } from './fixtures';

jest.mock('sonner', () => ({ toast: { success: jest.fn(), error: jest.fn() } }));
jest.mock('../src/services/event.service');
const list = eventService.list as jest.MockedFunction<typeof eventService.list>;
const create = eventService.create as jest.MockedFunction<typeof eventService.create>;
const remove = eventService.remove as jest.MockedFunction<typeof eventService.remove>;
const addSeats = eventService.addSeats as jest.MockedFunction<typeof eventService.addSeats>;

describe('AdminRoute (frontend guard)', () => {
  const ui = (
    <AdminRoute>
      <p>Secret back office</p>
    </AdminRoute>
  );
  it('hides admin screens from normal users', () => {
    renderPage(ui, { auth: makeAuth(makeUser({ role: 'USER' })) });
    expect(screen.getByText('Admins only')).toBeInTheDocument();
    expect(screen.queryByText('Secret back office')).not.toBeInTheDocument();
  });
  it('shows admin screens to admins', () => {
    renderPage(ui, { auth: makeAuth(makeUser({ role: 'ADMIN' })) });
    expect(screen.getByText('Secret back office')).toBeInTheDocument();
  });
  it('sends signed-out visitors to sign in', () => {
    renderPage(ui, { route: '/admin', path: '/admin', auth: makeAuth(null) });
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });
});

const admin = makeAuth(makeUser({ role: 'ADMIN' }));
const showManage = () =>
  renderPage(<ManageEventsPage />, { route: '/admin/events', path: '/admin/events', auth: admin });
const conflict = (message: string) =>
  new AxiosError('x', 'E', undefined, undefined, {
    status: 409,
    data: { success: false, error: { code: 'CONFLICT', message } },
    statusText: '',
    headers: {},
    config: {} as never,
  });

describe('ManageEventsPage (admin controls)', () => {
  beforeEach(() => {
    list.mockResolvedValue({
      events: [
        makeEvent({ id: 'e1', name: 'Midnight Jazz', totalSeats: 100, availableSeats: 40 }),
        makeEvent({ id: 'e2', name: 'Started Gig', hasStarted: true }),
      ],
      pagination: pagination(2),
    });
  });

  it('requests all events including past ones, and shows seat usage', async () => {
    showManage();
    const row = (await screen.findByText('Midnight Jazz')).closest('tr') as HTMLElement;
    expect(list).toHaveBeenCalledWith(expect.objectContaining({ includePast: true }));
    expect(within(row).getByText('60 booked of 100')).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Edit Midnight Jazz' })).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Delete Midnight Jazz' })).toBeInTheDocument();
  });

  it('does not allow adding seats to an event that has started', async () => {
    showManage();
    await screen.findByText('Started Gig');
    expect(screen.getByRole('button', { name: 'Add seats to Started Gig' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Add seats to Midnight Jazz' })).toBeEnabled();
  });

  it('confirms before deleting and reports the server refusal for events with bookings', async () => {
    remove.mockRejectedValue(conflict('This event has booking history and cannot be deleted.'));
    showManage();
    await userEvent.click(await screen.findByRole('button', { name: 'Delete Midnight Jazz' }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete event' }),
    );
    await waitFor(() => expect(remove).toHaveBeenCalledWith('e1'));
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        'This event has booking history and cannot be deleted.',
      ),
    );
  });

  it('adds seats and validates the number first', async () => {
    addSeats.mockResolvedValue(makeEvent());
    showManage();
    await userEvent.click(
      await screen.findByRole('button', { name: 'Add seats to Midnight Jazz' }),
    );
    const dialog = screen.getByRole('dialog', { name: 'Add seats' });
    const input = within(dialog).getByLabelText('Seats to add');
    await userEvent.clear(input);
    await userEvent.type(input, '0');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add seats' }));
    expect(await within(dialog).findByText(/whole number of seats/)).toBeInTheDocument();
    expect(addSeats).not.toHaveBeenCalled();
    await userEvent.clear(input);
    await userEvent.type(input, '25');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Add seats' }));
    await waitFor(() => expect(addSeats).toHaveBeenCalledWith('e1', 25));
  });

  it('validates the create form and shows field errors', async () => {
    showManage();
    await userEvent.click(await screen.findByRole('button', { name: 'New event' }));
    const dialog = screen.getByRole('dialog', { name: 'Create event' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Create event' }));
    expect(await within(dialog).findByText('Event name is required')).toBeInTheDocument();
    expect(within(dialog).getByText('Venue is required')).toBeInTheDocument();
    expect(within(dialog).getByText('Choose a date and time')).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('rejects a past date and a malformed price on the client', async () => {
    showManage();
    await userEvent.click(await screen.findByRole('button', { name: 'New event' }));
    const d = screen.getByRole('dialog', { name: 'Create event' });
    await userEvent.type(within(d).getByLabelText('Event name'), 'Old Show');
    await userEvent.type(within(d).getByLabelText(/Event code/), 'OLD-1');
    await userEvent.type(within(d).getByLabelText('Venue'), 'Hall');
    fireEvent.change(within(d).getByLabelText('Date and time'), {
      target: { value: '2020-01-01T10:00' },
    });
    await userEvent.type(within(d).getByLabelText(/Ticket price/), '12.345');
    await userEvent.click(within(d).getByRole('button', { name: 'Create event' }));
    expect(await within(d).findByText(/price like 499/)).toBeInTheDocument();
    fireEvent.change(within(d).getByLabelText(/Ticket price/), { target: { value: '499' } });
    await userEvent.click(within(d).getByRole('button', { name: 'Create event' }));
    expect(await within(d).findByText('Event date must be in the future')).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('creates an event with an exact decimal price and an ISO date', async () => {
    create.mockResolvedValue(makeEvent());
    showManage();
    await userEvent.click(await screen.findByRole('button', { name: 'New event' }));
    const d = screen.getByRole('dialog', { name: 'Create event' });
    await userEvent.type(within(d).getByLabelText('Event name'), 'Comedy Night');
    await userEvent.type(within(d).getByLabelText(/Event code/), 'COM-1');
    await userEvent.type(within(d).getByLabelText('Venue'), 'The Cellar');
    fireEvent.change(within(d).getByLabelText('Date and time'), {
      target: { value: '2099-06-01T19:30' },
    });
    await userEvent.type(within(d).getByLabelText(/Ticket price/), '499.50');
    await userEvent.click(within(d).getByRole('button', { name: 'Create event' }));
    await waitFor(() => expect(create).toHaveBeenCalledTimes(1));
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Comedy Night',
        eventCode: 'COM-1',
        venue: 'The Cellar',
        ticketPrice: '499.50',
        totalSeats: 100,
        category: 'Music',
        imageUrl: null,
        eventDateTime: new Date('2099-06-01T19:30').toISOString(),
      }),
    );
  });
});
