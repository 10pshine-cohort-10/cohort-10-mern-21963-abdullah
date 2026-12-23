import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { toAppError } from '../lib/toAppError';
import type { NoteInput } from '../validation/noteSchemas';

export interface Note {
  id: number;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteRepository {
  create(userId: number, input: NoteInput): Promise<number>;
  listByUser(userId: number): Promise<Note[]>;
  findById(userId: number, noteId: number): Promise<Note | null>;
  update(userId: number, noteId: number, input: NoteInput): Promise<boolean>;
  remove(userId: number, noteId: number): Promise<boolean>;
}

interface NoteRow extends RowDataPacket {
  id: number;
  title: string;
  content: string;
  created_at: Date;
  updated_at: Date;
}

const SELECT_NOTE = 'SELECT id, title, content, created_at, updated_at FROM notes';

function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Every query is scoped by user_id so one user can never reach another user's notes
export function createNoteRepository(pool: Pool): NoteRepository {
  return {
    async create(userId: number, { title, content }: NoteInput): Promise<number> {
      try {
        const [result] = await pool.execute<ResultSetHeader>(
          'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
          [userId, title, content],
        );
        return result.insertId;
      } catch (err) {
        throw toAppError(err, 'NOTE_CREATE_FAILED', 'Unable to create the note');
      }
    },

    async listByUser(userId: number): Promise<Note[]> {
      try {
        const [rows] = await pool.execute<NoteRow[]>(
          `${SELECT_NOTE} WHERE user_id = ? ORDER BY updated_at DESC, id DESC`,
          [userId],
        );
        return rows.map(toNote);
      } catch (err) {
        throw toAppError(err, 'NOTE_LIST_FAILED', 'Unable to load notes');
      }
    },

    async findById(userId: number, noteId: number): Promise<Note | null> {
      try {
        const [rows] = await pool.execute<NoteRow[]>(
          `${SELECT_NOTE} WHERE id = ? AND user_id = ?`,
          [noteId, userId],
        );
        const row = rows[0];
        return row ? toNote(row) : null;
      } catch (err) {
        throw toAppError(err, 'NOTE_LOOKUP_FAILED', 'Unable to load the note');
      }
    },

    async update(userId: number, noteId: number, { title, content }: NoteInput): Promise<boolean> {
      try {
        const [result] = await pool.execute<ResultSetHeader>(
          'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
          [title, content, noteId, userId],
        );
        return result.affectedRows > 0;
      } catch (err) {
        throw toAppError(err, 'NOTE_UPDATE_FAILED', 'Unable to update the note');
      }
    },

    async remove(userId: number, noteId: number): Promise<boolean> {
      try {
        const [result] = await pool.execute<ResultSetHeader>(
          'DELETE FROM notes WHERE id = ? AND user_id = ?',
          [noteId, userId],
        );
        return result.affectedRows > 0;
      } catch (err) {
        throw toAppError(err, 'NOTE_DELETE_FAILED', 'Unable to delete the note');
      }
    },
  };
}
