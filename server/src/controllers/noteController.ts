import type { RequestHandler } from 'express';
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

export function createNoteController(noteService: NoteService): NoteController {
  return {
    list: async (_req, res, next) => {
      try {
        res.json({ notes: await noteService.list(getUserId(res)) });
      } catch (err) {
        next(err);
      }
    },

    create: async (req, res, next) => {
      try {
        const input = parseInput(noteInputSchema, req.body);
        res.status(201).json({ note: await noteService.create(getUserId(res), input) });
      } catch (err) {
        next(err);
      }
    },

    get: async (req, res, next) => {
      try {
        const { id } = parseInput(noteParamsSchema, req.params);
        res.json({ note: await noteService.get(getUserId(res), id) });
      } catch (err) {
        next(err);
      }
    },

    update: async (req, res, next) => {
      try {
        const { id } = parseInput(noteParamsSchema, req.params);
        const input = parseInput(noteInputSchema, req.body);
        res.json({ note: await noteService.update(getUserId(res), id, input) });
      } catch (err) {
        next(err);
      }
    },

    remove: async (req, res, next) => {
      try {
        const { id } = parseInput(noteParamsSchema, req.params);
        await noteService.remove(getUserId(res), id);
        res.status(204).end();
      } catch (err) {
        next(err);
      }
    },
  };
}
