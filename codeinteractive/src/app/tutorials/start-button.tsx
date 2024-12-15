'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/loading-spinner';
import { useState } from 'react';

export default function StartButton({ tutorialUrl }: { tutorialUrl: string }) {
  const [loading, setLoading] = useState(false);

  return (
    <Button size="lg" variant="default" asChild={!loading} disabled={loading}>
      <Link href={tutorialUrl} onClick={() => setLoading(true)}>
        {loading ? <LoadingSpinner /> : 'Start'}
      </Link>
    </Button>
  );
}
