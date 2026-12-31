import { Router, type RequestHandler } from 'express';
import type { NoteController } from '../controllers/noteController';

export function createNoteRouter(controller: NoteController, requireAuth: RequestHandler): Router {
  const router = Router();

  router.use(requireAuth);
  router.get('/', controller.list);
  router.post('/', controller.create);
  router.get('/:id', controller.get);
  router.put('/:id', controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
