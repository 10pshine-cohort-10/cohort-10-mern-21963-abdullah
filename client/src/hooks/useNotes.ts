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
    let active = true;

    noteApi
      .list()
      .then((res) => {
        if (active) {
          setNotes(res.notes);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setLoadError(errorMessage(err));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback((): void => {
    setIsLoading(true);
    setLoadError(null);
    setAttempt((n) => n + 1);
  }, []);

  const remove = useCallback((id: number): Promise<void> => {
    setDeleteError(null);
    return noteApi
      .remove(id)
      .then(() => setNotes((all) => all.filter((n) => n.id !== id)))
      .catch((err: unknown) => setDeleteError(errorMessage(err)));
  }, []);

  return { notes, isLoading, loadError, deleteError, reload, remove };
}
