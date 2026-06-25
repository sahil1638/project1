import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }).trim(),
  password: z.string().min(1, { message: 'Password is required' }),
});

export type LoginInput = z.infer<typeof loginSchema>;

// Indian GSTIN Regex: 2 digits + 5 letters + 4 digits + 1 letter + 1 digit + 'Z' + 1 alphanumeric digit/letter
export const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const registerSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters' }).trim(),
  mobile_number: z
    .string()
    .min(10, { message: 'Mobile number must be at least 10 digits' })
    .max(15, { message: 'Mobile number cannot exceed 15 digits' })
    .regex(/^[0-9+\s-]+$/, { message: 'Invalid mobile number format' })
    .trim(),
  company_name: z.string().min(2, { message: 'Company Name must be at least 2 characters' }).trim(),
  gst_number: z
    .string()
    .toUpperCase()
    .regex(gstRegex, { message: 'Invalid Indian GST Number format (e.g. 22AAAAA0000A1Z5)' })
    .trim(),
  email: z.string().email({ message: 'Invalid email address' }).trim(),
  password: z.string().min(8, { message: 'Password must be at least 8 characters long' }),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export type AuthState = {
  errors?: {
    name?: string[];
    mobile_number?: string[];
    company_name?: string[];
    gst_number?: string[];
    email?: string[];
    password?: string[];
    global?: string[];
  };
  fields?: {
    name?: string;
    mobile_number?: string;
    company_name?: string;
    gst_number?: string;
    email?: string;
  };
  message?: string;
  success?: boolean;
};

