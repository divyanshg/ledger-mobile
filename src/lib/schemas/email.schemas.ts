import { z } from 'zod';

// Define email schema
export const emailSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.string().min(1, 'Role is required'),
});

export type EmailFormData = z.infer<typeof emailSchema>;
