import type { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { AppError, rethrowAs } from '../lib/AppError';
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
  update(userId: number, noteId: number, input: NoteInput): Promise<Note | null>;
  remove(userId: number, noteId: number): Promise<boolean>;
}

interface NoteRow extends RowDataPacket {
  id: number;
  title: string;
  content: string;
  created_at: Date;
  updated_at: Date;
}

// Per-account limits. The list endpoint returns every note, so this also bounds its response.
export const MAX_NOTES_PER_USER = 500;
export const MAX_BYTES_PER_USER = 10 * 1024 * 1024;

interface UsageRow extends RowDataPacket {
  notes: number;
  bytes: string;
}

const SELECT_NOTE = 'SELECT id, title, content, created_at, updated_at FROM notes';

const toNote = ({ id, title, content, created_at, updated_at }: NoteRow): Note => ({
  id,
  title,
  content,
  createdAt: created_at,
  updatedAt: updated_at,
});

// Locking the user row queues that user's writes, so parallel requests cannot overshoot a limit
// and an update can read back its own result
async function withUserLock<T>(
  pool: Pool,
  userId: number,
  work: (db: PoolConnection) => Promise<T>,
): Promise<T> {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    await db.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);
    const result = await work(db);
    await db.commit();
    return result;
  } catch (err) {
    // A failed rollback must not hide the original error
    await db.rollback().catch(() => undefined);
    throw err;
  } finally {
    db.release();
  }
}

// `replacedId` is left out of the totals because its old content is about to be overwritten
async function assertWithinLimits(
  db: PoolConnection,
  userId: number,
  content: string,
  replacedId = 0,
): Promise<void> {
  const [[usage]] = await db.execute<UsageRow[]>(
    `SELECT COUNT(*) AS notes, COALESCE(SUM(LENGTH(content)), 0) AS bytes
     FROM notes WHERE user_id = ? AND id <> ?`,
    [userId, replacedId],
  );
  const isFull = !replacedId && usage.notes >= MAX_NOTES_PER_USER;
  if (isFull || Number(usage.bytes) + Buffer.byteLength(content) > MAX_BYTES_PER_USER) {
    throw new AppError(409, 'NOTE_LIMIT_REACHED', 'Note storage limit reached');
  }
}

// Every query is scoped by user_id so one user can never reach another user's notes
export function createNoteRepository(pool: Pool): NoteRepository {
  const write = (sql: string, values: (string | number)[]): Promise<ResultSetHeader> =>
    pool.execute<ResultSetHeader>(sql, values).then(([result]) => result);

  const read = (sql: string, values: number[]): Promise<Note[]> =>
    pool.execute<NoteRow[]>(sql, values).then(([rows]) => rows.map(toNote));

  return {
    create: (userId, { title, content }) =>
      withUserLock(pool, userId, async (db) => {
        await assertWithinLimits(db, userId, content);
        const [result] = await db.execute<ResultSetHeader>(
          'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
          [userId, title, content],
        );
        return result.insertId;
      }).catch(rethrowAs('NOTE_CREATE_FAILED', 'Unable to create the note')),

    listByUser: (userId) =>
      read(`${SELECT_NOTE} WHERE user_id = ? ORDER BY updated_at DESC, id DESC`, [userId]).catch(
        rethrowAs('NOTE_LIST_FAILED', 'Unable to load notes'),
      ),

    findById: (userId, noteId) =>
      read(`${SELECT_NOTE} WHERE id = ? AND user_id = ?`, [noteId, userId])
        .then(([note]) => note ?? null)
        .catch(rethrowAs('NOTE_LOOKUP_FAILED', 'Unable to load the note')),

    update: (userId, noteId, { title, content }) =>
      withUserLock(pool, userId, async (db) => {
        const select = `${SELECT_NOTE} WHERE id = ? AND user_id = ?`;
        const [found] = await db.execute<NoteRow[]>(select, [noteId, userId]);
        if (found.length === 0) {
          return null;
        }
        await assertWithinLimits(db, userId, content, noteId);
        await db.execute('UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?', [
          title,
          content,
          noteId,
          userId,
        ]);
        // FOR UPDATE reads the latest row, so a delete that slipped in still ends in a 404
        const [[row]] = await db.execute<NoteRow[]>(`${select} FOR UPDATE`, [noteId, userId]);
        return row ? toNote(row) : null;
      }).catch(rethrowAs('NOTE_UPDATE_FAILED', 'Unable to update the note')),

    remove: (userId, noteId) =>
      write('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, userId])
        .then((result) => result.affectedRows > 0)
        .catch(rethrowAs('NOTE_DELETE_FAILED', 'Unable to delete the note')),
  };
}
