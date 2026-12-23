import { useEffect, useState, type ReactElement } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { errorMessage } from '../api/client';
import { noteApi, type NoteDraft } from '../api/noteApi';
import { ErrorMessage } from '../components/ErrorMessage';
import { NoteForm } from '../components/NoteForm';

const EMPTY_DRAFT: NoteDraft = { title: '', content: '' };

export function NoteEditorPage(): ReactElement {
  const { id } = useParams();
  const noteId = id === undefined ? null : Number(id);
  const navigate = useNavigate();
  const [draft, setDraft] = useState<NoteDraft | null>(noteId === null ? EMPTY_DRAFT : null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (noteId === null) {
      return;
    }
    let isActive = true;

    async function loadNote(targetId: number): Promise<void> {
      try {
        const { note } = await noteApi.get(targetId);
        if (isActive) {
          setDraft({ title: note.title, content: note.content });
        }
      } catch (err) {
        if (isActive) {
          setLoadError(errorMessage(err));
        }
      }
    }

    void loadNote(noteId);
    return () => {
      isActive = false;
    };
  }, [noteId]);

  // Failures propagate to NoteForm, which displays them
  function save(changes: NoteDraft): Promise<void> {
    const request = noteId === null ? noteApi.create(changes) : noteApi.update(noteId, changes);
    return request.then(() => navigate('/'));
  }

  function renderContent(): ReactElement {
    if (loadError) {
      return <ErrorMessage message={loadError} />;
    }
    if (!draft) {
      return <p>Loading note...</p>;
    }
    return <NoteForm initialDraft={draft} onSave={save} onCancel={() => navigate('/')} />;
  }

  return (
    <main className="page">
      <h1>{noteId === null ? 'New note' : 'Edit note'}</h1>
      {renderContent()}
    </main>
  );
}
