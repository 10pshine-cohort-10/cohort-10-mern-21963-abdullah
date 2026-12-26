import { AppError } from '../lib/AppError';
import { logger } from '../lib/logger';
import { sanitizeContent } from '../lib/sanitizeContent';
import type { Note, NoteRepository } from '../repositories/noteRepository';
import type { NoteInput } from '../validation/noteSchemas';

export interface NoteService {
  create(userId: number, input: NoteInput): Promise<Note>;
  list(userId: number): Promise<Note[]>;
  get(userId: number, noteId: number): Promise<Note>;
  update(userId: number, noteId: number, input: NoteInput): Promise<Note>;
  remove(userId: number, noteId: number): Promise<void>;
}

const noteNotFound = (): AppError => new AppError(404, 'NOTE_NOT_FOUND', 'Note not found');

const sanitizeInput = ({ title, content }: NoteInput): NoteInput => ({
  title,
  content: sanitizeContent(content),
});

export function createNoteService(notes: NoteRepository): NoteService {
  const get = (userId: number, noteId: number): Promise<Note> =>
    notes.findById(userId, noteId).then((note) => {
      if (!note) {
        throw noteNotFound();
      }
      return note;
    });

  return {
    get,

    list: (userId) => notes.listByUser(userId),

    create: (userId, input) =>
      notes.create(userId, sanitizeInput(input)).then((noteId) => {
        logger.info({ userId, noteId }, 'Note created');
        return get(userId, noteId);
      }),

    update: (userId, noteId, input) =>
      notes.update(userId, noteId, sanitizeInput(input)).then((updated) => {
        if (!updated) {
          throw noteNotFound();
        }
        logger.info({ userId, noteId }, 'Note updated');
        return get(userId, noteId);
      }),

    remove: (userId, noteId) =>
      notes.remove(userId, noteId).then((removed) => {
        if (!removed) {
          throw noteNotFound();
        }
        logger.info({ userId, noteId }, 'Note deleted');
      }),
  };
}
