import { z } from 'zod';

export const userCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  mobile_number: z.string().min(10, 'Mobile number must be at least 10 digits'),
  user_type: z.enum(['admin', 'salesperson']),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const userUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  mobile_number: z.string().min(10, 'Mobile number must be at least 10 digits'),
  user_type: z.enum(['admin', 'salesperson']),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
});
