import * as React from 'react';
import TutorialRunner from '@/components/tutorial-runner/tutorial-runner';
import { chapters, parts } from '@/app/tutorials/testing-in-dotnet/_steps/metadata';
import { createClient } from '@/utils/supabase/server';
import { getApiUrl, initCourse, start } from '@/lib/api-provider';
import { getUsername } from '@/lib/utils';

export default async function DotnetUnitTesting() {
  const client = await createClient();
  const { data } = await client.auth.getUser();
  const username = getUsername(data.user);
  const codeServerUrl = `${getApiUrl(username)}/?folder=/tmp/${username}/testing-in-dotnet`;

  await start({ courseId: 'testing-in-dotnet', userId: username });
  await initCourse({ user: username, course: 'testing-in-dotnet' });

  return (
    <TutorialRunner
      tutorial={'testing-in-dotnet'}
      steps={parts}
      chapters={chapters}
      user={username}
      codeServerUrl={codeServerUrl}
    />
  );
}
