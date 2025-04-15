'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { createClient } from '@/utils/supabase/client';
import { User } from '@supabase/auth-js';

export function AuthButton() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };

    fetchUser();
  }, []);

  return user ? (
    <Button asChild size="sm" variant="default">
      <Link href="/tutorials">Start Learning</Link>
    </Button>
  ) : (
    <Button asChild size="sm" variant="default">
      <Link href="/auth/sign-in">Sign In</Link>
    </Button>
  );
}
