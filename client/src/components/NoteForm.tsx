import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useState, type ReactElement } from 'react';
import type { NoteDraft } from '../api/noteApi';
import { useSubmit } from '../hooks/useSubmit';
import { EditorToolbar } from './EditorToolbar';
import { ErrorMessage } from './ErrorMessage';
import { TextField } from './TextField';

interface NoteFormProps {
  initialDraft: NoteDraft;
  onSave: (draft: NoteDraft) => Promise<void>;
  onCancel: () => void;
}

export function NoteForm({ initialDraft, onSave, onCancel }: NoteFormProps): ReactElement {
  const [title, setTitle] = useState(initialDraft.title);
  const editor = useEditor({
    extensions: [StarterKit],
    content: initialDraft.content,
    editorProps: { attributes: { 'aria-label': 'Note content', role: 'textbox' } },
  });
  const { error, isSubmitting, handleSubmit } = useSubmit(() =>
    onSave({ title, content: editor.getHTML() }),
  );

  return (
    <form onSubmit={handleSubmit}>
      <TextField label="Title" value={title} onChange={setTitle} maxLength={255} required />
      <div className="editor">
        <EditorToolbar editor={editor} />
        <EditorContent editor={editor} />
      </div>
      {error && <ErrorMessage message={error} />}
      <div className="actions">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Save'}
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
