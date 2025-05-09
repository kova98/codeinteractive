'use client';

import { createClient } from '@/utils/supabase/client.ts';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LoadingSpinner } from '@/components/loading-spinner';

export function DemoCourseButton()  {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function onclick()  {
    setIsLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error || !data?.user) {
      const { data, error } = await supabase.auth.signInAnonymously();
    }

    router.push('/tutorial/demo');
  }

  return (
    <div className="flex flex-col items-center gap-3 pt-4">
      <Button size="lg" onClick={onclick} disabled={isLoading} className="text-lg font-semibold px-8 py-6">
        Demo The Course
      </Button>
      <span className="text-muted-foreground text-base">{isLoading ? "creating your dev environment...": "(it takes 2 minutes)"}</span>
      {isLoading &&  <LoadingSpinner/>}
    </div>

  );
}
