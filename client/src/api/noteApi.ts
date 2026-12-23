import { apiRequest } from './client';

export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteDraft {
  title: string;
  content: string;
}

export const noteApi = {
  list(): Promise<{ notes: Note[] }> {
    return apiRequest<{ notes: Note[] }>('/notes');
  },

  get(id: number): Promise<{ note: Note }> {
    return apiRequest<{ note: Note }>(`/notes/${id}`);
  },

  create(draft: NoteDraft): Promise<{ note: Note }> {
    return apiRequest<{ note: Note }>('/notes', { method: 'POST', body: draft });
  },

  update(id: number, draft: NoteDraft): Promise<{ note: Note }> {
    return apiRequest<{ note: Note }>(`/notes/${id}`, { method: 'PUT', body: draft });
  },

  remove(id: number): Promise<void> {
    return apiRequest<void>(`/notes/${id}`, { method: 'DELETE' });
  },
};
