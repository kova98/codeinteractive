import React, { useState } from 'react';
import posthog from 'posthog-js';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading-spinner';

interface NotifyDialogProps {
  open: boolean;
  userEmail: string | null;
  tutorialId: string;
  description: string;
  successMessage: string;
  triggerEvent: string;
  notifyEvent: string;
  setOpen: (open: boolean) => void;
}

export function NotifyDialog({
  open,
  userEmail,
  tutorialId,
  description,
  successMessage,
  triggerEvent,
  notifyEvent,
  setOpen,
}: NotifyDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [inputEmail, setInputEmail] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    let emailToCapture = userEmail;
    if (emailToCapture?.length === 0) {
      emailToCapture = inputEmail;
    }
    posthog.capture(notifyEvent, {
      tutorialId,
      email: emailToCapture,
    });

    setIsSubscribed(true);
    setIsSubmitting(false);
  };

  const handleOpenChange = (open: boolean) => {
    setOpen(open);
    if (!open) {
      setIsSubscribed(false);
      setIsSubmitting(false);
      setInputEmail('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        {isSubscribed ? (
          <div className="py-6 text-center space-y-3">
            <Bell className="mx-auto h-12 w-12 text-green-500" />
            <DialogTitle>You&apos;re all set!</DialogTitle>
            <DialogDescription>{successMessage}</DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Coming Soon</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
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
  );
}
