import { z } from 'zod';

export const internalRoleOptions = [
  { value: 'salesperson', label: 'Salesperson' },
  { value: 'admin', label: 'Administrator' },
] as const;

export type InternalRole = (typeof internalRoleOptions)[number]['value'];

export const getInternalRoleLabel = (role: InternalRole) =>
  internalRoleOptions.find((option) => option.value === role)?.label ?? 'Select system role';

export const userCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  mobile_number: z.string().min(10, 'Mobile number must be at least 10 digits'),
  user_type: z.enum(['admin', 'salesperson']),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const userUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  mobile_number: z.string().min(10, 'Mobile number must be at least 10 digits'),
  user_type: z.enum(['admin', 'salesperson']),
  password: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
});
