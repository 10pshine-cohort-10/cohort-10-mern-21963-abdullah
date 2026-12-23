import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ApiError } from '../src/api/client';
import { noteApi, type Note } from '../src/api/noteApi';
import { NoteEditorPage } from '../src/pages/NoteEditorPage';

const note: Note = {
  id: 4,
  title: 'Plan',
  content: '<p>Ship it</p>',
  createdAt: '2026-01-01T10:00:00.000Z',
  updatedAt: '2026-01-01T10:00:00.000Z',
};

function renderAt(path: string): void {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>Dashboard</p>} />
        <Route path="/notes/new" element={<NoteEditorPage />} />
        <Route path="/notes/:id" element={<NoteEditorPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NoteEditorPage', () => {
  afterEach(() => jest.restoreAllMocks());

  it('creates a note and returns to the dashboard', async () => {
    const create = jest.spyOn(noteApi, 'create').mockResolvedValue({ note });
    renderAt('/notes/new');

    await userEvent.type(screen.getByLabelText('Title'), 'Plan');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(create).toHaveBeenCalledWith({ title: 'Plan', content: '<p></p>' });
    expect(await screen.findByText('Dashboard')).toBeInTheDocument();
  });

  it('loads and updates an existing note', async () => {
    jest.spyOn(noteApi, 'get').mockResolvedValue({ note });
    const update = jest.spyOn(noteApi, 'update').mockResolvedValue({ note });
    renderAt('/notes/4');

    expect(await screen.findByText('Ship it')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(update).toHaveBeenCalledWith(4, { title: 'Plan', content: '<p>Ship it</p>' });
  });

  it('stays on the editor and shows why saving failed', async () => {
    jest
      .spyOn(noteApi, 'create')
      .mockRejectedValue(new ApiError(500, 'NOTE_CREATE_FAILED', 'Unable to create the note'));
    renderAt('/notes/new');

    await userEvent.type(screen.getByLabelText('Title'), 'Plan');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to create the note');
  });

  it('cancels without saving', async () => {
    const create = jest.spyOn(noteApi, 'create');
    renderAt('/notes/new');

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });
});
