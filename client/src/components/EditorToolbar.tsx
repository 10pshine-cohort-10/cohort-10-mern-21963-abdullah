import { useEditorState, type Editor } from '@tiptap/react';
import type { ReactElement } from 'react';

interface EditorToolbarProps {
  editor: Editor;
}

interface ToolbarItem {
  label: string;
  isActive: (editor: Editor) => boolean;
  toggle: (editor: Editor) => void;
}

const ITEMS: ToolbarItem[] = [
  {
    label: 'Bold',
    isActive: (editor) => editor.isActive('bold'),
    toggle: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    label: 'Italic',
    isActive: (editor) => editor.isActive('italic'),
    toggle: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  {
    label: 'Heading',
    isActive: (editor) => editor.isActive('heading', { level: 2 }),
    toggle: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: 'Bullet list',
    isActive: (editor) => editor.isActive('bulletList'),
    toggle: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: 'Numbered list',
    isActive: (editor) => editor.isActive('orderedList'),
    toggle: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
];

export function EditorToolbar({ editor }: EditorToolbarProps): ReactElement {
  const activeItems = useEditorState({
    editor,
    selector: ({ editor: current }) => ITEMS.map((item) => item.isActive(current)),
  });

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {ITEMS.map((item, index) => (
        <button
          key={item.label}
          type="button"
          aria-pressed={activeItems[index]}
          onClick={() => item.toggle(editor)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
