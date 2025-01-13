import { getDriverUrl } from '@/lib/api-provider';
import { createClient } from '@/utils/supabase/server';
import { parts } from '@/app/tutorials/testing-in-dotnet/_steps/metadata';
import { NextResponse } from 'next/server';
import { getUsername } from '@/lib/utils';

export async function POST(req: Request) {
  const requestJson = await req.json();

  const part = parseInt(requestJson['part']);
  const chapter = parseInt(requestJson['chapter']);
  const courseId = requestJson['courseId'];

  const partObj = parts.find((p) => p.chapter === chapter && p.part === part);
  const checks = partObj?.checks ?? [];
  const testProject = partObj?.testProject ?? '';

  const client = await createClient();
  const { data } = await client.auth.getUser();
  const username = getUsername(data.user);
  const request = {
    user: username,
    courseId: courseId,
    checks: checks,
    testProject: testProject,
  };

  const url = getDriverUrl(username);

  try {
    const response = await fetch(`${url}/submit/test`, {
      method: 'POST',
      body: JSON.stringify(request),
    });

    const json = await response.json();
    return NextResponse.json(json);
  } catch (err) {
    console.error('POST submit/test:', err);
    // return response
    return { failedChecks: [], testOutput: {} };
  }
}
