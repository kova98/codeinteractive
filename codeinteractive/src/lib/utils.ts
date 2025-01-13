import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { User } from '@supabase/auth-js';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getUsername(user: User | null) {
  let username = '';
  if (user?.is_anonymous) {
    username = 'tmp' + user.id.split('-')[0];
  } else {
    username = user?.email!.split('@')[0];
  }

  return username;
}
