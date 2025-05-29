import TutorialRunner from '@/components/tutorial-runner/tutorial-runner';
import { Step } from '@/lib/models';
import * as React from 'react';
import { createClient } from '@/utils/supabase/server';
import { getApiUrl, initCourse, start } from '@/lib/api-provider';
import { getUsername } from '@/lib/utils';
import { PrismaClient } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';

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

    if (!data.user) {
      return notFound()
    }
    
    if (params.id !== "demo") {
      return <div className="text-center mt-10">
        <h1 className="text-2xl font-bold mb-4">Currently unavailable</h1>
        </div>;
    }

    // Require non anonymous account for all courses except demo
    if (data.user?.is_anonymous && params.id !== "demo") {
      // redirect
      return redirect(`/auth/sign-up`);
    }

    let username = getUsername(data.user);
    const codeServerUrl = `${getApiUrl(username)}/?folder=/tmp/${username}/${params.id}`;

    // Initialize the course
    await start({ courseId: params.id, userId: username });
    await initCourse({ user: username, course: params.id });
    
    // Fetch steps and chapters in parallel
    const [steps, chapters] = await Promise.all([
      prisma.tutorialStep.findMany({
        where: { tutorialId: params.id },
        orderBy: [{ chapter: 'asc' }, { part: 'asc' }],
      }),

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
        steps={steps as Step[]}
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
