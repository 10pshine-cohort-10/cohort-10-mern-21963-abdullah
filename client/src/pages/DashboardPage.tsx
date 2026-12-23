import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage } from '../components/ErrorMessage';
import { NoteCard } from '../components/NoteCard';
import { useNotes } from '../hooks/useNotes';

export function DashboardPage(): ReactElement {
  const { notes, isLoading, loadError, deleteError, reload, remove } = useNotes();

  function renderNotes(): ReactElement {
    if (isLoading) {
      return <p>Loading notes...</p>;
    }
    if (loadError) {
      return (
        <>
          <ErrorMessage message={loadError} />
          <button type="button" onClick={() => void reload()}>
            Retry
          </button>
        </>
      );
    }
    if (notes.length === 0) {
      return <p>You have no notes yet.</p>;
    }
    return (
      <ul className="note-list">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} onDelete={remove} />
        ))}
      </ul>
    );
  }

  return (
    <main className="page">
      <h1>Notes</h1>
      <Link to="/notes/new">New note</Link>
      {deleteError && <ErrorMessage message={deleteError} />}
      {renderNotes()}
    </main>
  );
}
