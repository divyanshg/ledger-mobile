import { z } from 'zod';

// Validation schema
export const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be 10 digits')
    .max(10, 'Phone number must be 10 digits')
    // Validate 10 digits starting with [6-9] (Indian mobile number format)
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid phone number'),
});

export type PhoneFormData = z.infer<typeof phoneSchema>;

export const passwordLoginSchema = z.object({
  password: z.string().min(1, 'Password is required'),
  // role: z.string().min(1, 'Role is required'),
});

export type PasswordLoginFormData = z.infer<typeof passwordLoginSchema>;

export const setupPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Must contain at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type SetupPasswordFormData = z.infer<typeof setupPasswordSchema>;
