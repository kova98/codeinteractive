import TutorialRunner from '@/components/tutorial-runner/tutorial-runner';
import { Step } from '@/lib/models';
import * as React from 'react';
import { createClient } from '@/utils/supabase/server';
import { getApiUrl, initCourse, start } from '@/lib/api-provider';
import { getUsername } from '@/lib/utils';
import { PrismaClient } from '@prisma/client';
import { notFound } from 'next/navigation';

interface PageProps {
  params: {
    id: string;
  };
}

export default async function TutorialPage({ params }: PageProps) {
  const prisma = new PrismaClient();

  try {
    // Get user data and setup
    const client = await createClient();
    const { data } = await client.auth.getUser();
    const username = getUsername(data.user);
    const codeServerUrl = `${getApiUrl(username)}/?folder=/tmp/${username}/${params.id}`;

    // Initialize the course
    await start({ courseId: params.id, userId: username });
    await initCourse({ user: username, course: params.id });
    // Fetch steps and chapters in parallel
    const [steps, chapters] = await Promise.all([
      prisma.tutorialStep.findMany({
        where: { tutorialId: params.id },
        orderBy: [{ chapter: 'asc' }, { part: 'asc' }],
      }) as Promise<Step[]>,

      prisma.tutorialChapter.findMany({
        where: { tutorialId: params.id },
        orderBy: { number: 'asc' },
      }),
    ]);
    if (steps.length === 0 || chapters.length === 0) {
      notFound();
    }

    // Map chapters to the expected format
    const mappedChapters = chapters.map((chapter) => ({
      number: chapter.number,
      title: chapter.title,
    }));

    return (
      <TutorialRunner
        tutorial={params.id}
        steps={steps}
        chapters={mappedChapters}
        user={username}
        userEmail={data.user?.email ?? ''}
        codeServerUrl={codeServerUrl}
      />
    );
  } finally {
    await prisma.$disconnect();
  }
}
