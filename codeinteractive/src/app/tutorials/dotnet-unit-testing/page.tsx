import * as React from 'react';
import TutorialRunner from '@/components/tutorial-runner/tutorial-runner';
import { parts } from '@/app/tutorials/dotnet-unit-testing/_parts/metadata';

const DotnetUnitTesting: React.FC = () => {
  // dont render in production
  // if (process.env.NODE_ENV === 'production') {
  //   return <p>Coming soon</p>;
  // }

  return <TutorialRunner parts={parts} />;
};

export default DotnetUnitTesting;
