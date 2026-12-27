import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { rethrowAs } from '../lib/AppError';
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

const toNote = ({ id, title, content, created_at, updated_at }: NoteRow): Note => ({
  id,
  title,
  content,
  createdAt: created_at,
  updatedAt: updated_at,
});

// Every query is scoped by user_id so one user can never reach another user's notes
export function createNoteRepository(pool: Pool): NoteRepository {
  const write = (sql: string, values: (string | number)[]): Promise<ResultSetHeader> =>
    pool.execute<ResultSetHeader>(sql, values).then(([result]) => result);

  const read = (sql: string, values: number[]): Promise<Note[]> =>
    pool.execute<NoteRow[]>(sql, values).then(([rows]) => rows.map(toNote));

  return {
    create: (userId, { title, content }) =>
      write('INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)', [
        userId,
        title,
        content,
      ])
        .then((result) => result.insertId)
        .catch(rethrowAs('NOTE_CREATE_FAILED', 'Unable to create the note')),

    listByUser: (userId) =>
      read(`${SELECT_NOTE} WHERE user_id = ? ORDER BY updated_at DESC, id DESC`, [userId]).catch(
        rethrowAs('NOTE_LIST_FAILED', 'Unable to load notes'),
      ),

    findById: (userId, noteId) =>
      read(`${SELECT_NOTE} WHERE id = ? AND user_id = ?`, [noteId, userId])
        .then(([note]) => note ?? null)
        .catch(rethrowAs('NOTE_LOOKUP_FAILED', 'Unable to load the note')),

    update: (userId, noteId, { title, content }) =>
      write('UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?', [
        title,
        content,
        noteId,
        userId,
      ])
        .then((result) => result.affectedRows > 0)
        .catch(rethrowAs('NOTE_UPDATE_FAILED', 'Unable to update the note')),

    remove: (userId, noteId) =>
      write('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, userId])
        .then((result) => result.affectedRows > 0)
        .catch(rethrowAs('NOTE_DELETE_FAILED', 'Unable to delete the note')),
  };
}
