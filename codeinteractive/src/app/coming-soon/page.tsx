'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LandingPageNavbar } from '@/app/LandingPageNavbar';

export default function ComingSoon() {
  const [email, setEmail] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (res.ok) {
      setSuccess(true);
      setEmail('');
    } else {
      setSuccess(false);
    }

    setLoading(false);
  };

  return (
    <>
      <LandingPageNavbar />
      <div className="flex flex-col items-center justify-center h-[calc(100vh-74px)] bg-background text-foreground">
        <div className="max-w-md w-full space-y-6 px-4 sm:px-0">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">Coming Soon</h1>
            <p className="mt-3 text-muted-foreground">
              Code Interactive is launching soon. <br />
              Subscribe to get notified!
            </p>
          </div>
          {success && <p className="text-center">Subscribed successfully!</p>}
          {!success && (
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                type="email"
                name="email"
                placeholder="Enter your email"
                className="flex-1"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button disabled={loading} type="submit">
                Subscribe
              </Button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
