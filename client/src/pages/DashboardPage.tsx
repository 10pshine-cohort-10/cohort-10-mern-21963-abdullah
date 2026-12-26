import { Plus } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { ErrorMessage } from '../components/ErrorMessage';
import { FileDropArea } from '../components/FileDropArea';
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
          <button type="button" onClick={reload}>
            Retry
          </button>
        </>
      );
    }
    if (notes.length === 0) {
      return <p className="empty">You have no notes yet.</p>;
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
    <FileDropArea
      heading="Notes"
      onImported={reload}
      actions={
        <Link className="button primary" to="/notes/new">
          <Plus size={18} aria-hidden="true" />
          New note
        </Link>
      }
    >
      {deleteError && <ErrorMessage message={deleteError} />}
      {renderNotes()}
    </FileDropArea>
  );
}
