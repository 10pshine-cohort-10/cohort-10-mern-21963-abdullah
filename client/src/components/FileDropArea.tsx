import { Upload } from 'lucide-react';
import type { DragEvent, ReactElement, ReactNode } from 'react';
import { useFileImport } from '../hooks/useFileImport';
import { ACCEPTED_EXTENSIONS } from '../import/fileToNote';
import { ErrorMessage } from './ErrorMessage';

interface FileDropAreaProps {
  onImported: () => void;
  children: ReactNode;
}

export function FileDropArea({ onImported, children }: FileDropAreaProps): ReactElement {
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
      {children}
      <label className="drop-hint">
        <Upload size={18} aria-hidden="true" />
        {isImporting ? 'Importing...' : 'Drop files here or click to import'}
        <small>{ACCEPTED_EXTENSIONS.join(', ')}</small>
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
      {failures.map((failure) => (
        <ErrorMessage key={failure} message={failure} />
      ))}
    </main>
  );
}
