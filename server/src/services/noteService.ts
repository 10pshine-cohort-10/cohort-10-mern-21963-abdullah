import { AppError } from '../lib/AppError';
import { logger } from '../lib/logger';
import { sanitizeContent } from '../lib/sanitizeContent';
import { toAppError } from '../lib/toAppError';
import type { Note, NoteRepository } from '../repositories/noteRepository';
import type { NoteInput } from '../validation/noteSchemas';

export interface NoteService {
  create(userId: number, input: NoteInput): Promise<Note>;
  list(userId: number): Promise<Note[]>;
  get(userId: number, noteId: number): Promise<Note>;
  update(userId: number, noteId: number, input: NoteInput): Promise<Note>;
  remove(userId: number, noteId: number): Promise<void>;
}

function noteNotFound(): AppError {
  return new AppError(404, 'NOTE_NOT_FOUND', 'Note not found');
}

function sanitizeInput({ title, content }: NoteInput): NoteInput {
  return { title, content: sanitizeContent(content) };
}

export function createNoteService(notes: NoteRepository): NoteService {
  async function get(userId: number, noteId: number): Promise<Note> {
    try {
      const note = await notes.findById(userId, noteId);
      if (!note) {
        throw noteNotFound();
      }
      return note;
    } catch (err) {
      throw toAppError(err, 'NOTE_LOOKUP_FAILED', 'Unable to load the note');
    }
  }

  return {
    get,

    async create(userId: number, input: NoteInput): Promise<Note> {
      try {
        const noteId = await notes.create(userId, sanitizeInput(input));
        logger.info({ userId, noteId }, 'Note created');
        return await get(userId, noteId);
      } catch (err) {
        throw toAppError(err, 'NOTE_CREATE_FAILED', 'Unable to create the note');
      }
    },

    async list(userId: number): Promise<Note[]> {
      try {
        return await notes.listByUser(userId);
      } catch (err) {
        throw toAppError(err, 'NOTE_LIST_FAILED', 'Unable to load notes');
      }
    },

    async update(userId: number, noteId: number, input: NoteInput): Promise<Note> {
      try {
        const updated = await notes.update(userId, noteId, sanitizeInput(input));
        if (!updated) {
          throw noteNotFound();
        }
        logger.info({ userId, noteId }, 'Note updated');
        return await get(userId, noteId);
      } catch (err) {
        throw toAppError(err, 'NOTE_UPDATE_FAILED', 'Unable to update the note');
      }
    },

    async remove(userId: number, noteId: number): Promise<void> {
      try {
        const removed = await notes.remove(userId, noteId);
        if (!removed) {
          throw noteNotFound();
        }
        logger.info({ userId, noteId }, 'Note deleted');
      } catch (err) {
        throw toAppError(err, 'NOTE_DELETE_FAILED', 'Unable to delete the note');
      }
    },
  };
}
