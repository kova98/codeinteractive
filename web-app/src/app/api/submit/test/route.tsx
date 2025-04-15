import { PrismaClient } from '@prisma/client';
import { getDriverUrl } from '@/lib/api-provider';
import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { getUsername } from '@/lib/utils';
import { Step } from '@/lib/models';

export async function POST(req: Request) {
  const prisma = new PrismaClient();
  const requestJson = await req.json();
  const part = parseInt(requestJson['part']);
  const chapter = parseInt(requestJson['chapter']);
  const courseId = requestJson['courseId'];

  // Fetch the specific step from database
  const step = (await prisma.tutorialStep.findUnique({
    where: {
      tutorialId_chapter_part: {
        tutorialId: courseId,
        chapter: chapter,
        part: part,
      },
    },
  })) as Step;

  const client = await createClient();
  const { data } = await client.auth.getUser();
  const username = getUsername(data.user);

  const request = {
    user: username,
    courseId: courseId,
    checks: step?.checks ?? [],
    testProject: step?.testProject ?? '',
  };

  const url = getDriverUrl(username);

  let endpoint = '/submit/run';
  if (courseId === 'dotnet-unit-testing') {
    endpoint = '/submit/test';
  }

  try {
    const response = await fetch(`${url}/${endpoint}`, {
      method: 'POST',
      body: JSON.stringify(request),
    });

    const json = await response.json();
    return NextResponse.json(json);
  } catch (err) {
    console.error('POST submit/test:', err);
    return NextResponse.json({ failedChecks: [], testOutput: {} });
  }
}
