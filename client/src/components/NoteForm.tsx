import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { ArrowLeft, Check } from 'lucide-react';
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
    <form className="note-form card" onSubmit={handleSubmit}>
      <div className="note-form-bar">
        <button type="button" onClick={onCancel}>
          <ArrowLeft size={18} aria-hidden="true" />
          All notes
        </button>
        <div className="actions">
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className="primary" type="submit" disabled={isSubmitting}>
            <Check size={18} aria-hidden="true" />
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
      <TextField label="Title" value={title} onChange={setTitle} maxLength={255} required />
      {error && <ErrorMessage message={error} />}
      <div className="editor">
        <EditorToolbar editor={editor} />
        <EditorContent editor={editor} />
      </div>
    </form>
  );
}
