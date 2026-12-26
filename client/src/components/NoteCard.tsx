import { Trash2 } from 'lucide-react';
import type { ReactElement } from 'react';
import { Link } from 'react-router-dom';
import type { Note } from '../api/noteApi';

interface NoteCardProps {
  note: Note;
  onDelete: (id: number) => Promise<void>;
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export function NoteCard({ note, onDelete }: NoteCardProps): ReactElement {
  function handleDelete(): void {
    if (window.confirm(`Delete "${note.title}"?`)) {
      void onDelete(note.id);
    }
  }

  return (
    <li className="note-card">
      <div>
        <Link to={`/notes/${note.id}`}>{note.title}</Link>
        <div>
          <small>Updated {dateFormat.format(new Date(note.updatedAt))}</small>
        </div>
      </div>
      <button type="button" onClick={handleDelete} aria-label={`Delete ${note.title}`}>
        <Trash2 size={18} aria-hidden="true" />
      </button>
    </li>
  );
}
