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

type NoteResponse = Promise<{ note: Note }>;

export const noteApi = {
  list: () => apiRequest<{ notes: Note[] }>('/notes'),
  get: (id: number): NoteResponse => apiRequest(`/notes/${id}`),
  create: (body: NoteDraft): NoteResponse => apiRequest('/notes', { method: 'POST', body }),
  update: (id: number, body: NoteDraft): NoteResponse =>
    apiRequest(`/notes/${id}`, { method: 'PUT', body }),
  remove: (id: number) => apiRequest<void>(`/notes/${id}`, { method: 'DELETE' }),
};
