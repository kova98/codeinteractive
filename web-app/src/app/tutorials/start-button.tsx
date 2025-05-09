'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/loading-spinner';
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import posthog from 'posthog-js';
import { NotifyDialog } from '@/components/notify-dialog';
import { redirect, useRouter } from 'next/navigation';

interface StartButtonProps {
  tutorialUrl: string;
  tutorialId: string;
}

export default function StartButton({ tutorialId }: StartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAnon, setIsAnon] = useState(true);
  const router = useRouter();
  let tutorialUrl = '/tutorial/' + tutorialId;

  useEffect(() => {
    async function loadUser() {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);
      setIsAnon(user?.is_anonymous ?? true);
    }
    loadUser();
  }, []);

  const enabledCourses = ['dotnet-unit-testing', 'dotnet-csharp-basics', 'dotnet-calculator-project', 'dotnet-todo-project', 'dotnet-ef-basics', 'dotnet-chat-app'];

  const handleClick = (e: React.MouseEvent) => {
    posthog.capture('tutorial_button_clicked', {
      tutorialId,
      userEmail: userEmail,
    });

    if (isAnon) {
      e.preventDefault();
      router.push('/auth/sign-in?from=tutorials&tutorialId=' + tutorialId);
      return;
    }

    if (!enabledCourses.includes(tutorialId)) {
      e.preventDefault();
      setDialogOpen(true);
      return;
    }
    setLoading(true);
  };

  let finalTutorialUrl = tutorialUrl;

  return (
    <>
      <Button size="lg" variant="default" asChild={!loading} disabled={loading}>
        <Link href={finalTutorialUrl} onClick={handleClick}>
          {loading ? <LoadingSpinner /> : 'Start Course'}
        </Link>
      </Button>

      <NotifyDialog
        setOpen={setDialogOpen}
        open={dialogOpen}
        userEmail={userEmail}
        tutorialId={tutorialId}
        description="This tutorial is currently in development. Would you like to be notified when it's ready?"
        successMessage="We'll notify you when this tutorial becomes available."
        triggerEvent="tutorial_button_clicked"
        notifyEvent="tutorial_notification_requested"
      />
    </>
  );
}
