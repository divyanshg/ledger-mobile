import { z } from 'zod';

export const registerSchema = z.object({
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
  // day: z
  //   .string()
  //   .min(1, 'Day is required')
  //   .refine((val) => {
  //     const day = parseInt(val);
  //     return day >= 1 && day <= 31;
  //   }, 'Day must be between 1 and 31'),
  // month: z
  //   .string()
  //   .min(1, 'Month is required')
  //   .refine((val) => {
  //     const month = parseInt(val);
  //     return month >= 1 && month <= 12;
  //   }, 'Month must be between 1 and 12'),
  // year: z
  //   .string()
  //   .min(1, 'Year is required')
  //   .refine((val) => {
  //     const year = parseInt(val);
  //     const currentYear = new Date().getFullYear();
  //     return year >= 1900 && year <= currentYear - 18;
  //   }, 'You must be at least 18 years old'),
});
// .refine(
//   (data) => {
//     // Additional date validation
//     const day = parseInt(data.day);
//     const month = parseInt(data.month);
//     const year = parseInt(data.year);

//     const date = new Date(year, month - 1, day);
//     return (
//       date.getDate() === day &&
//       date.getMonth() === month - 1 &&
//       date.getFullYear() === year
//     );
//   },
//   {
//     message: 'Please enter a valid date',
//     path: ['day'], // This will show the error on the day field
//   }
// );

export type RegisterFormData = z.infer<typeof registerSchema>;
