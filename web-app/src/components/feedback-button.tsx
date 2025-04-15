'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Flag, Linkedin, Mail } from 'lucide-react';
import * as React from 'react';
import { createClient } from '@/utils/supabase/client';

export function FeedbackButton({ children }: { children?: React.ReactNode }) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [feedbackMessage, setFeedbackMessage] = React.useState('');
  const [comment, setComment] = React.useState('');
  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault(); // Prevent default form submission (redirect)
    setIsSubmitting(true);
    setFeedbackMessage('');

    const supabase = await createClient();
    const user = await supabase.auth.getUser();

    const data = new URLSearchParams();
    data.set('comment', comment);
    data.set('email', user.data.user?.email ?? '');
    data.set('name', user.data.user?.email ?? '');

    const response = await fetch('/api/feedback', {
      method: 'POST',
      body: data,
    });

    if (response.ok) {
      setSuccess(true);
    } else {
      setFeedbackMessage('There was an error submitting your feedback.');
    }

    setIsSubmitting(false);
  };

  function openChange(open) {
    if (!open) {
      // wait for 1 sec and reset the form
      setTimeout(() => {
        setSuccess(false);
        setFeedbackMessage('');
        setComment('');
      }, 1000);
    }
  }

  return (
    <Dialog onOpenChange={openChange}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="ghost" size="sm">
            <Flag />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        {success && (
          <div className="text-center">
            <p>Thank you for your feedback!</p>
          </div>
        )}
        {!success && (
          <>
            <DialogHeader>
              <DialogTitle>Feedback</DialogTitle>
              <DialogDescription>What could we do better?</DialogDescription>
            </DialogHeader>

            <Textarea
              placeholder="Write your comment here..."
              className="mt-1"
              required
              onChange={(event) => {
                setComment(event.target.value);
              }}
            />

            {/* Submit Button */}
            <Button type="submit" className="w-full" disabled={isSubmitting} onClick={handleSubmit}>
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>

            {/* Feedback Message */}
            {feedbackMessage && <div className="mt-4 text-center text-sm text-muted-foreground">{feedbackMessage}</div>}

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or contact us via</span>
              </div>
            </div>
            <Button variant="outline" className="w-full" type="button">
              <Linkedin className="mr-2 h-4 w-4" />
              <a href="https://www.linkedin.com/company/code-interactive-dev">LinkedIn</a>
            </Button>
            <Button variant="outline" className="w-full mt-2" type="button">
              <Mail className="mr-2 h-4 w-4" />
              <a href="mailto:roko@codeinteractive.dev">Email</a>
            </Button>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
