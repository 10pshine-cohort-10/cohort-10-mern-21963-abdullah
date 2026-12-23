import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApiError } from '../src/api/client';
import { noteApi, type Note } from '../src/api/noteApi';
import { DashboardPage } from '../src/pages/DashboardPage';

const note: Note = {
  id: 1,
  title: 'Groceries',
  content: '',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
};

function renderDashboard(): void {
  render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );
}

describe('DashboardPage', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows an empty state', async () => {
    jest.spyOn(noteApi, 'list').mockResolvedValue({ notes: [] });

    renderDashboard();

    expect(await screen.findByText('You have no notes yet.')).toBeInTheDocument();
  });

  it('retries after a failed load', async () => {
    jest
      .spyOn(noteApi, 'list')
      .mockRejectedValueOnce(new ApiError(500, 'NOTE_LIST_FAILED', 'Unable to load notes'))
      .mockResolvedValue({ notes: [note] });
    renderDashboard();

    await userEvent.click(await screen.findByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('link', { name: 'Groceries' })).toBeInTheDocument();
  });

  it('deletes a note after confirmation', async () => {
    jest.spyOn(noteApi, 'list').mockResolvedValue({ notes: [note] });
    const remove = jest.spyOn(noteApi, 'remove').mockResolvedValue();
    jest.spyOn(window, 'confirm').mockReturnValue(true);
    renderDashboard();

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Groceries' }));

    expect(remove).toHaveBeenCalledWith(1);
    expect(await screen.findByText('You have no notes yet.')).toBeInTheDocument();
  });
});
