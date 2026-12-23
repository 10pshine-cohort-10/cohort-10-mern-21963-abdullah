import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/client';
import { noteApi, type Note } from '../api/noteApi';

export interface NotesState {
  notes: Note[];
  isLoading: boolean;
  loadError: string | null;
  deleteError: string | null;
  reload(): void;
  remove(id: number): Promise<void>;
}

export function useNotes(): NotesState {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadNotes(): Promise<void> {
      try {
        const response = await noteApi.list();
        if (isActive) {
          setNotes(response.notes);
        }
      } catch (err) {
        if (isActive) {
          setLoadError(errorMessage(err));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadNotes();
    return () => {
      isActive = false;
    };
  }, [attempt]);

  const reload = useCallback((): void => {
    setIsLoading(true);
    setLoadError(null);
    setAttempt((current) => current + 1);
  }, []);

  const remove = useCallback(async (id: number): Promise<void> => {
    setDeleteError(null);
    try {
      await noteApi.remove(id);
      setNotes((current) => current.filter((note) => note.id !== id));
    } catch (err) {
      setDeleteError(errorMessage(err));
    }
  }, []);

  return { notes, isLoading, loadError, deleteError, reload, remove };
}
