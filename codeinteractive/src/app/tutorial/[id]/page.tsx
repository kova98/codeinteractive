import TutorialRunner from '@/components/tutorial-runner/tutorial-runner';
import { Step } from '@/lib/models';
import * as React from 'react';
import { createClient } from '@/utils/supabase/server';
import { getApiUrl, initCourse, start } from '@/lib/api-provider';
import { getUsername } from '@/lib/utils';
import { PrismaClient } from '@prisma/client';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function TutorialPage({ params }: PageProps) {
  // Get user data and setup
  const prisma = new PrismaClient();
  const client = await createClient();
  const { data } = await client.auth.getUser();
  const username = getUsername(data.user);
  const codeServerUrl = `${getApiUrl(username)}/?folder=/tmp/${username}/${params.id}`;

  // Initialize the course
  await start({ courseId: params.id, userId: username });
  await initCourse({ user: username, course: params.id });

  const steps = (await prisma.tutorialStep.findMany({
    where: {
      tutorialId: params.id,
    },
    orderBy: [{ chapter: 'asc' }, { part: 'asc' }],
  })) as Step[];

  // Extract unique chapters from steps
  const chapters = Array.from(new Set(steps.map((step) => step.chapter)))
    .map((chapterNum) => ({
      value: chapterNum as number,
      label: steps.find((s) => s.chapter === chapterNum)?.label as string,
    }))
    .sort((a, b) => a.value - b.value);

  return (
    <TutorialRunner
      tutorial={params.id}
      steps={steps}
      chapters={chapters}
      user={username}
      codeServerUrl={codeServerUrl}
    />
  );
}
