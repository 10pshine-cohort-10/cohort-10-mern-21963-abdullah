import { useState } from 'react';
import { errorMessage } from '../api/client';
import { noteApi } from '../api/noteApi';
import { fileToNote, ImportError } from '../import/fileToNote';

export interface FileImportState {
  isImporting: boolean;
  failures: string[];
  importFiles(files: File[]): Promise<void>;
}

export function useFileImport(onImported: () => void): FileImportState {
  const [isImporting, setIsImporting] = useState(false);
  const [failures, setFailures] = useState<string[]>([]);

  async function importFiles(files: File[]): Promise<void> {
    if (isImporting || files.length === 0) {
      return;
    }
    setIsImporting(true);
    setFailures([]);
    let imported = 0;

    // One at a time, so a bad file does not stop the rest
    for (const file of files) {
      try {
        await noteApi.create(await fileToNote(file));
        imported += 1;
      } catch (err) {
        const reason = err instanceof ImportError ? err.message : errorMessage(err);
        setFailures((all) => [...all, `${file.name}: ${reason}`]);
      }
    }

    setIsImporting(false);
    if (imported > 0) {
      onImported();
    }
  }

  return { isImporting, failures, importFiles };
}
