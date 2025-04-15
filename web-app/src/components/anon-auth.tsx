'use client';

import { createClient } from '@/utils/supabase/client.ts';
import { useEffect } from 'react';

export default function AnonAuth() {
  useEffect(() => {
    const anonAuth = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.auth.getUser();

      if (error || !data?.user) {
        const { data, error } = await supabase.auth.signInAnonymously();
      }
    };

    anonAuth();
  }, []);

  return;
}
