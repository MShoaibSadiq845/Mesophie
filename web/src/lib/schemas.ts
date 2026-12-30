import { z } from 'zod';

export const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Email is required.').email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const registerFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Name must be under 80 characters.'),
  email: z.string().trim().min(1, 'Email is required.').email('Please enter a valid email address.'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters.')
    .max(100, 'Password is too long.'),
});

export const studentJoinFormSchema = z.object({
  joinCode: z
    .string()
    .trim()
    .min(3, 'Class code must be at least 3 characters.')
    .max(20, 'Class code must be under 20 characters.')
    .regex(/^[A-Za-z0-9-]+$/, 'Class code can only contain letters, numbers, and hyphens.'),
  pseudonymId: z
    .string()
    .trim()
    .min(2, 'Pseudonym ID must be at least 2 characters.')
    .max(40, 'Pseudonym ID must be under 40 characters.')
    .regex(/^[A-Za-z0-9_-]+$/, 'Pseudonym ID can only contain letters, numbers, _ and -.'),
});

export const classroomFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Class name must be at least 2 characters.')
    .max(100, 'Class name must be under 100 characters.'),
  gradeLevel: z
    .string()
    .trim()
    .min(1, 'Grade level is required.')
    .max(40, 'Grade level must be under 40 characters.'),
  joinCode: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[A-Za-z0-9-]{3,20}$/.test(v), {
      message: 'Join code must be 3–20 letters, numbers, or hyphens.',
    }),
});

export const addStudentsFormSchema = z
  .object({
    customPseudonym: z.string().trim().optional(),
    bulkCount: z.coerce
      .number({ invalid_type_error: 'Please enter a valid number.' })
      .int('Count must be a whole number.')
      .min(1, 'Minimum is 1 student.')
      .max(30, 'Maximum is 30 students at once.'),
  })
  .refine(
    (d) => !d.customPseudonym || /^[A-Za-z0-9_-]{2,40}$/.test(d.customPseudonym),
    {
      path: ['customPseudonym'],
      message: 'Pseudonym ID must be 2–40 characters (letters, numbers, _ or -).',
    },
  );

export const assignmentFormSchema = z.object({
  classroomId: z.string().min(1, 'Please select a classroom.'),
  title: z
    .string()
    .trim()
    .min(2, 'Assignment title must be at least 2 characters.')
    .max(150, 'Title must be under 150 characters.'),
  subject: z.string().trim().min(2, 'Subject must be at least 2 characters.').max(60),
  language: z.enum(['English', 'German']),
  targetWordCount: z.coerce
    .number({ invalid_type_error: 'Target word count must be a number.' })
    .int('Word count must be a whole number.')
    .min(20, 'Minimum word count is 20.')
    .max(10000, 'Maximum word count is 10,000.'),
  instructions: z
    .string()
    .trim()
    .min(10, 'Instructions must be at least 10 characters.')
    .max(3000, 'Instructions are too long.'),
  dueDate: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || !val.trim()) return true;
        const parsed = new Date(val);
        if (isNaN(parsed.getTime())) return false;
        // Allow 60s tolerance for current minute selection
        return parsed.getTime() >= Date.now() - 60000;
      },
      { message: 'Due date must be in the present or future.' },
    ),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type StudentJoinFormValues = z.infer<typeof studentJoinFormSchema>;
export type ClassroomFormValues = z.infer<typeof classroomFormSchema>;
export type AddStudentsFormValues = z.infer<typeof addStudentsFormSchema>;
export type AssignmentFormValues = z.infer<typeof assignmentFormSchema>;
