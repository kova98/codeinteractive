'use client';

import React from 'react';
import { createClient } from '@/utils/supabase/server';
import { Button } from '@/components/ui/button';

const LogoutButton: React.FC = () => {
  async function signOut() {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
  }
  return <Button onClick={signOut}>Sign out</Button>;
};

export default LogoutButton;
