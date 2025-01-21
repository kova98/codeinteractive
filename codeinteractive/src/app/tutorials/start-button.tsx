'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/loading-spinner';
import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Bell } from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import posthog from 'posthog-js';

interface StartButtonProps {
  tutorialUrl: string;
  tutorialId: string;
}

export default function StartButton({ tutorialId }: StartButtonProps) {
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inputEmail, setInputEmail] = useState('');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  let tutorialUrl = '/tutorials/' + tutorialId;
  if (tutorialId === 'dotnet-unit-testing') {
    tutorialUrl = '/tutorials/unit-testing';
  }
  useEffect(() => {
    async function loadUser() {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);
      posthog.capture('tutorial_button_clicked', {
        tutorialId,
        userEmail: user?.email ?? null,
      });
    }
    loadUser();
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    if (tutorialId !== 'dotnet-unit-testing') {
      e.preventDefault();
      setDialogOpen(true);
      return;
    }
    setLoading(true);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let emailToCapture = userEmail;
    if (emailToCapture?.length === 0) {
      emailToCapture = inputEmail;
    }
    posthog.capture('tutorial_notification_requested', {
      tutorialId,
      email: emailToCapture,
    });

    setIsSubscribed(true);
    setIsSubmitting(false);
  };

  function openChange(open: boolean) {
    if (!open) {
      setTimeout(() => {
        setIsSubscribed(false);
        setInputEmail('');
      }, 1000);
    }
    setDialogOpen(open);
  }

  let finalTutorialUrl = tutorialUrl;
  if (tutorialId === 'dotnet-unit-testing') {
    finalTutorialUrl = '/tutorials/testing-in-dotnet';
  }

  return (
    <>
      <Button size="lg" variant="default" asChild={!loading} disabled={loading}>
        <Link href={finalTutorialUrl} onClick={handleClick}>
          {loading ? <LoadingSpinner /> : 'Start Course'}
        </Link>
      </Button>

      <Dialog open={dialogOpen} onOpenChange={openChange}>
        <DialogContent>
          {isSubscribed ? (
            <div className="py-6 text-center space-y-3">
              <Bell className="mx-auto h-12 w-12 text-green-500" />
              <DialogTitle>You&apos;re all set!</DialogTitle>
              <DialogDescription>We&apos;ll notify you when this tutorial becomes available.</DialogDescription>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Coming Soon</DialogTitle>
                <DialogDescription>
                  This tutorial is currently in development. Would you like to be notified when it's ready?
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubscribe} className="space-y-4 py-4">
                {!userEmail && (
                  <div className="space-y-2">
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={inputEmail}
                      onChange={(e) => setInputEmail(e.target.value)}
                      required
                    />
                  </div>
                )}

                <DialogFooter>
                  <Button type="submit" disabled={isSubmitting || (!userEmail && !inputEmail)} className="w-full">
                    {isSubmitting ? (
                      <LoadingSpinner />
                    ) : (
                      <>
                        <Bell className="mr-2 h-4 w-4" />
                        Notify Me
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
