import { z } from 'zod';

const MAX_CONTENT_LENGTH = 1_000_000;

export const noteInputSchema = z.object({
  title: z.string().trim().min(1).max(255),
  content: z.string().max(MAX_CONTENT_LENGTH),
});

export const noteParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type NoteInput = z.infer<typeof noteInputSchema>;
