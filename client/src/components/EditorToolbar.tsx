import { useEditorState, type ChainedCommands, type Editor } from '@tiptap/react';
import {
  Bold,
  Code,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Quote,
  type LucideIcon,
} from 'lucide-react';
import type { ReactElement } from 'react';

interface EditorToolbarProps {
  editor: Editor;
}

interface ToolbarItem {
  label: string;
  icon: LucideIcon;
  name: string;
  level?: 1 | 2;
  toggle: (chain: ChainedCommands) => ChainedCommands;
}

const ITEMS: ToolbarItem[] = [
  { label: 'Bold', icon: Bold, name: 'bold', toggle: (c) => c.toggleBold() },
  { label: 'Italic', icon: Italic, name: 'italic', toggle: (c) => c.toggleItalic() },
  {
    label: 'Heading 1',
    icon: Heading1,
    name: 'heading',
    level: 1,
    toggle: (c) => c.toggleHeading({ level: 1 }),
  },
  {
    label: 'Heading 2',
    icon: Heading2,
    name: 'heading',
    level: 2,
    toggle: (c) => c.toggleHeading({ level: 2 }),
  },
  { label: 'Bullet list', icon: List, name: 'bulletList', toggle: (c) => c.toggleBulletList() },
  {
    label: 'Numbered list',
    icon: ListOrdered,
    name: 'orderedList',
    toggle: (c) => c.toggleOrderedList(),
  },
  { label: 'Quote', icon: Quote, name: 'blockquote', toggle: (c) => c.toggleBlockquote() },
  { label: 'Code block', icon: Code, name: 'codeBlock', toggle: (c) => c.toggleCodeBlock() },
];

export function EditorToolbar({ editor }: EditorToolbarProps): ReactElement {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      ITEMS.map(({ name, level }) => e.isActive(name, level ? { level } : {})),
  });

  return (
    <div className="toolbar" role="toolbar" aria-label="Formatting">
      {ITEMS.map(({ label, icon: Icon, toggle }, i) => (
        <button
          key={label}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={active[i]}
          onClick={() => toggle(editor.chain().focus()).run()}
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
