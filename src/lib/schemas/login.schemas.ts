import { z } from 'zod';

// Validation schema
export const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    // Allows either:
    // 1. +91 followed by 10 digits starting with [6-9]
    // 2. Or plain 10 digits starting with [6-9]
    .regex(/^(\+91)?[6-9]\d{9}$/, 'Please enter a valid phone number'),
});

export type PhoneFormData = z.infer<typeof phoneSchema>;

