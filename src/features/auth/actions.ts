'use server';

import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { createClient as createServerClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { rateLimit } from '@/lib/rate-limit';
import { loginSchema, registerSchema, AuthState } from './types';
import { z } from 'zod';
import { env } from '@/lib/env';

/**
 * Handles shared login for Admin, Salesperson, and Customer.
 */
export async function loginAction(state: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const validated = loginSchema.safeParse({ email, password });
  if (!validated.success) {
    return {
      success: false,
      errors: validated.error.flatten().fieldErrors,
    };
  }

  // Rate limiting: 10 attempts per 15 minutes per IP + Email combination
  const headerList = await headers();
  const ip = headerList.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const limitResult = await rateLimit(`login:${ip}:${email}`, 10, 900);
  if (!limitResult.success) {
    return {
      success: false,
      errors: {
        global: ['Too many login attempts. Please try again after 15 minutes.'],
      },
    };
  }

  const supabase = await createServerClient();
  const { error, data } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      success: false,
      errors: {
        global: [error?.message || 'Invalid email or password'],
      },
    };
  }

  // Retrieve user profile to check role and status
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('user_type, status')
    .eq('id', data.user.id)
    .single();

  if (profileError || !profile) {
    // If no profile exists, sign out and error
    await supabase.auth.signOut();
    return {
      success: false,
      errors: {
        global: ['Account profile not found.'],
      },
    };
  }

  if (profile.status === 'disabled') {
    await supabase.auth.signOut();
    return {
      success: false,
      errors: {
        global: ['Your account has been disabled. Please contact support.'],
      },
    };
  }

  revalidatePath('/', 'layout');

  if (profile.status === 'request') {
    redirect('/pending-approval');
  }

  // Redirect based on role
  if (profile.user_type === 'admin' || profile.user_type === 'salesperson') {
    redirect('/admin/dashboard');
  } else if (profile.user_type === 'customer') {
    redirect('/customer/products');
  }

  redirect('/login');
}

/**
 * Handles Customer Self-Registration.
 */
export async function registerCustomerAction(state: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const name = formData.get('name') as string;
  const mobile_number = formData.get('mobile_number') as string;
  const company_name = formData.get('company_name') as string;
  const gst_number = formData.get('gst_number') as string;
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  const validated = registerSchema.safeParse({
    name,
    mobile_number,
    company_name,
    gst_number,
    email,
    password,
  });

  if (!validated.success) {
    return {
      success: false,
      errors: validated.error.flatten().fieldErrors,
      fields: { name, mobile_number, company_name, gst_number, email },
    };
  }

  // Rate limiting: 5 attempts per hour per IP
  const headerList = await headers();
  const ip = headerList.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const limitResult = await rateLimit(`register:${ip}`, 5, 3600);
  if (!limitResult.success) {
    return {
      success: false,
      errors: {
        global: ['Too many registration attempts from this connection. Please try again later.'],
      },
      fields: { name, mobile_number, company_name, gst_number, email },
    };
  }

  const supabase = await createServerClient();
  const adminDb = createAdminClient();

  // Create Auth User
  const { error: signUpError, data: authData } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name },
    },
  });

  if (signUpError || !authData.user) {
    return {
      success: false,
      errors: {
        global: [signUpError?.message || 'Failed to create user credentials.'],
      },
      fields: { name, mobile_number, company_name, gst_number, email },
    };
  }

  // Insert profile row using admin client to guarantee success (bypassing RLS chicken-and-egg)
  const { error: profileError } = await adminDb
    .from('profiles')
    .insert({
      id: authData.user.id,
      user_type: 'customer',
      status: 'request',
      name,
      mobile_number,
      company_name,
      gst_number,
      email,
    });

  if (profileError) {
    // If profile insert fails, clean up the auth user
    await adminDb.auth.admin.deleteUser(authData.user.id);
    return {
      success: false,
      errors: {
        global: [profileError.message || 'Failed to initialize user profile.'],
      },
      fields: { name, mobile_number, company_name, gst_number, email },
    };
  }

  // Insert global notification for internal users about the new registration
  await adminDb
    .from('notifications')
    .insert({
      user_id: null, // targets all admins/salespersons
      type: 'new_registration',
      title: 'New Registration Request',
      message: `${name} has registered on behalf of ${company_name} (GST: ${gst_number}) and is awaiting approval.`,
      reference_id: authData.user.id,
    });

  revalidatePath('/', 'layout');
  redirect('/pending-approval');
}

/**
 * Handles Logout.
 */
export async function logoutAction() {
  const supabase = await createServerClient();
  await supabase.auth.signOut();
  revalidatePath('/', 'layout');
  redirect('/login');
}

/**
 * Request password reset email action.
 */
export async function forgotPasswordAction(state: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const email = formData.get('email') as string;

  if (!email || !z.string().email().safeParse(email).success) {
    return {
      success: false,
      errors: { email: ['Please provide a valid business email address.'] },
    };
  }

  // Rate limiting: 3 password reset attempts per 15 minutes per IP + Email
  const headerList = await headers();
  const ip = headerList.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const limitResult = await rateLimit(`forgot-password:${ip}:${email}`, 3, 900);
  if (!limitResult.success) {
    return {
      success: false,
      errors: {
        global: ['Too many password reset requests. Please try again after 15 minutes.'],
      },
    };
  }

  const supabase = await createServerClient();
  const origin = env.NEXT_PUBLIC_APP_URL;

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/reset-password`,
  });

  if (error) {
    return {
      success: false,
      errors: { global: [error.message] },
    };
  }

  return {
    success: true,
    message: 'Reset password link has been sent to your email address.',
  };
}

/**
 * Reset password action.
 */
export async function resetPasswordAction(state: AuthState | undefined, formData: FormData): Promise<AuthState> {
  const password = formData.get('password') as string;
  const confirmPassword = formData.get('confirm_password') as string;

  if (!password || password.length < 8) {
    return {
      success: false,
      errors: { password: ['Password must be at least 8 characters long.'] },
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      errors: { password: ['Passwords do not match.'] },
    };
  }

  // Rate limiting: 5 password reset attempts per 15 minutes per IP
  const headerList = await headers();
  const ip = headerList.get('x-forwarded-for')?.split(',')[0].trim() || '127.0.0.1';
  const limitResult = await rateLimit(`reset-password:${ip}`, 5, 900);
  if (!limitResult.success) {
    return {
      success: false,
      errors: {
        global: ['Too many attempts to reset password. Please try again later.'],
      },
    };
  }

  const supabase = await createServerClient();
  const { error } = await supabase.auth.updateUser({
    password: password,
  });

  if (error) {
    return {
      success: false,
      errors: { global: [error.message] },
    };
  }

  revalidatePath('/', 'layout');
  return {
    success: true,
    message: 'Password reset successfully. Redirecting you to sign in…',
  };
}
