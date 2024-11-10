import * as React from 'react';
import TutorialRunner from '@/components/tutorial-runner/tutorial-runner';
import { parts } from '@/app/tutorials/dotnet-unit-testing/_parts/metadata';
import { createClient } from '@/utils/supabase/server';
import { getApiUrl, start, StartRequest } from '@/lib/api-provider';

export default async function DotnetUnitTesting() {
  const client = await createClient();
  const { data } = await client.auth.getUser();
  const username = data.user?.email!.split('@')[0];
  const codeServerUrl = getApiUrl(username) + '/?folder=/tmp/codeinteractive/testing-in-dotnet';

  const req: StartRequest = {
    courseId: 'testing-in-dotnet',
    userId: username,
  };

  await start(req);

  return <TutorialRunner parts={parts} user={username} codeServerUrl={codeServerUrl} />;
}
