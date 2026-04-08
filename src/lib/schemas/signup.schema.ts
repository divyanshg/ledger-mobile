import { z } from 'zod';

export const signupProfileSchema = z
  .object({
    firstName: z
      .string()
      .min(1, 'First name is required')
      .min(2, 'First name must be at least 2 characters')
      .regex(/^[a-zA-Z\s]+$/, 'First name must contain only letters'),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .min(2, 'Last name must be at least 2 characters')
      .regex(/^[a-zA-Z\s]+$/, 'Last name must contain only letters'),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    password: z.string().optional(),
  })
  .refine(
    (data) => !data.email || (data.password && data.password.length >= 6),
    {
      message: 'Password must be at least 6 characters when email is provided',
      path: ['password'],
    }
  );

export const referralCodeSchema = z.object({
  referralCode: z.string().optional().or(z.literal('')),
});

export type SignupProfileFormData = z.infer<typeof signupProfileSchema>;
export type ReferralCodeFormData = z.infer<typeof referralCodeSchema>;
