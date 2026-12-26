import type { Request, RequestHandler } from 'express';
import { getUserId } from '../middleware/requireAuth';
import type { NoteService } from '../services/noteService';
import { noteInputSchema, noteParamsSchema } from '../validation/noteSchemas';
import { parseInput } from '../validation/parseInput';

export interface NoteController {
  list: RequestHandler;
  create: RequestHandler;
  get: RequestHandler;
  update: RequestHandler;
  remove: RequestHandler;
}

const noteId = (req: Request): number => parseInput(noteParamsSchema, req.params).id;

export function createNoteController(notes: NoteService): NoteController {
  return {
    list: (_req, res) =>
      notes.list(getUserId(res)).then((found) => {
        res.json({ notes: found });
      }),

    create: (req, res) =>
      notes.create(getUserId(res), parseInput(noteInputSchema, req.body)).then((note) => {
        res.status(201).json({ note });
      }),

    get: (req, res) =>
      notes.get(getUserId(res), noteId(req)).then((note) => {
        res.json({ note });
      }),

    update: (req, res) =>
      notes
        .update(getUserId(res), noteId(req), parseInput(noteInputSchema, req.body))
        .then((note) => {
          res.json({ note });
        }),

    remove: (req, res) =>
      notes.remove(getUserId(res), noteId(req)).then(() => {
        res.status(204).end();
      }),
  };
}
