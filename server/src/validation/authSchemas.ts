import { z } from 'zod';

// bcrypt ignores everything past 72 bytes
const MAX_PASSWORD_BYTES = 72;

const email = z.string().trim().toLowerCase().pipe(z.email().max(255));

export const signUpSchema = z.object({
  email,
  password: z
    .string()
    .min(8)
    .refine((value) => Buffer.byteLength(value) <= MAX_PASSWORD_BYTES, 'Password is too long'),
  displayName: z.string().trim().min(1).max(100),
});

export const logInSchema = z.object({
  email,
  password: z.string().min(1),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type LogInInput = z.infer<typeof logInSchema>;
