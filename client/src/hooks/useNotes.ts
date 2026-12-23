import { useCallback, useEffect, useState } from 'react';
import { errorMessage } from '../api/client';
import { noteApi, type Note } from '../api/noteApi';

export interface NotesState {
  notes: Note[];
  isLoading: boolean;
  loadError: string | null;
  deleteError: string | null;
  reload(): Promise<void>;
  remove(id: number): Promise<void>;
}

export function useNotes(): NotesState {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const reload = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const response = await noteApi.list();
      setNotes(response.notes);
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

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
