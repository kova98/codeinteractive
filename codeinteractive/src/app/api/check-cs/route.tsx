import { NextRequest, NextResponse } from 'next/server';
import { getApiUrl } from '@/lib/api-provider';

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get('username');
  const url = `${getApiUrl(username)}/healthz`;
  const maxRetries = 10;
  const delayInMs = 2000;

  try {
    for (let retries = 0; retries <= maxRetries; retries++) {
      const response = await fetch(url);

      if (response.ok) {
        return NextResponse.json({ available: true });
      }

      if (response.status !== 502 || retries === maxRetries) {
        return NextResponse.json({ available: false });
      }

      await new Promise((resolve) => setTimeout(resolve, delayInMs));
    }
  } catch (error) {
    console.error('Error checking code server health:', error);
    return NextResponse.json({ available: false });
  }
}
