import { createClient } from '@/utils/supabase/client';
import posthog from 'posthog-js';

export type AuthError = {
  message: string;
};

export class AuthService {
  private static async getSupabase() {
    return await createClient();
  }

  static async signInWithEmail(email: string, password: string): Promise<AuthError | null> {
    const supabase = await this.getSupabase();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { message: error.message };
    }

    posthog.identify(email);

    return null;
  }

  static async signUpWithEmail(email: string, password: string): Promise<AuthError | null> {
    const supabase = await this.getSupabase();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { message: error.message };
    }

    posthog.identify(email);

    return null;
  }

  static async signInWithOAuth(provider: 'google' | 'github'): Promise<AuthError | null> {
    const supabase = await this.getSupabase();

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      return { message: error.message };
    }

    return null;
  }
}
