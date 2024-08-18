'use client';

import * as React from 'react';
import { TypographyH2, TypographyH3, TypographyP, TypographyList } from '@/components/typography-components';

export const Part1: React.FC = () => {
  return (
    <div>
      <TypographyH2>Introduction</TypographyH2>
      <TypographyP>
        In this chapter, we will cover the <strong>basics</strong> and set you up for a road to <strong>simpler</strong>
        ,<strong>cleaner</strong>, and more <strong>maintainable</strong> code in .NET using xUnit.
      </TypographyP>
      <TypographyH3>The Benefits of Unit Testing</TypographyH3>
      <TypographyP>
        Testing is a vital part of software development. It ensures our solutions do what we expect them to do and gives
        us both the <strong>confidence</strong> to deliver new features, as well as assure{' '}
        <strong>no regressions</strong> are introduced into the existing features. In most projects, the majority of the
        tests you write will be unit tests.
      </TypographyP>
      <TypographyP>
        Unit Tests are <strong>small</strong>, <strong>fast</strong>, <strong>automated</strong> tests that test
        specific <strong>behaviors</strong> in <strong>isolation</strong>.
      </TypographyP>
      <TypographyP>Unit Tests, among other things:</TypographyP>
      <TypographyList>
        <li>
          Provide <strong>short feedback loops</strong>
        </li>
        <li>
          Improve <strong>code quality</strong> and <strong>maintainability</strong>
        </li>
        <li>
          Reduce <strong>bug density</strong>
        </li>
      </TypographyList>
    </div>
  );
};
