import { NextRequest, NextResponse } from 'next/server';
import { getApiUrl } from '@/lib/api-provider';

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get('username');
  const url = getApiUrl(username);
  try {
    const response = await fetch(url + '/healthz');

    if (response.ok) {
      return NextResponse.json({ available: true });
    } else {
      return NextResponse.json({ available: false });
    }
  } catch (error) {
    console.error('Error checking code server:', error);
    return NextResponse.json({ available: false });
  }
}
