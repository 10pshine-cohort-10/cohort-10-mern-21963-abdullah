import { Upload } from 'lucide-react';
import type { DragEvent, ReactElement, ReactNode } from 'react';
import { useFileImport } from '../hooks/useFileImport';
import { ACCEPTED_EXTENSIONS } from '../import/fileToNote';
import { ErrorMessage } from './ErrorMessage';

interface FileDropAreaProps {
  heading: string;
  actions: ReactNode;
  onImported: () => void;
  children: ReactNode;
}

export function FileDropArea({
  heading,
  actions,
  onImported,
  children,
}: FileDropAreaProps): ReactElement {
  const { isImporting, failures, importFiles } = useFileImport(onImported);

  function allowDrop(event: DragEvent): void {
    event.preventDefault();
  }

  function handleDrop(event: DragEvent): void {
    event.preventDefault();
    void importFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <main className="page drop-area" onDragOver={allowDrop} onDrop={handleDrop}>
      <header className="page-header">
        <h1>{heading}</h1>
        <div className="actions">
          <label className="button import-button">
            <Upload size={18} aria-hidden="true" />
            {isImporting ? 'Importing...' : 'Import notes'}
            <input
              className="visually-hidden"
              type="file"
              multiple
              accept={ACCEPTED_EXTENSIONS.join(',')}
              disabled={isImporting}
              onChange={(event) => {
                void importFiles(Array.from(event.target.files ?? []));
                event.target.value = '';
              }}
            />
          </label>
          {actions}
        </div>
      </header>
      <p className="muted">
        Import or drop {ACCEPTED_EXTENSIONS.join(', ')} files anywhere on this page.
      </p>
      {failures.map((failure) => (
        <ErrorMessage key={failure} message={failure} />
      ))}
      {children}
    </main>
  );
}
