'use client';

import * as React from 'react';
import { TypographyH2, TypographyH3, TypographyList, TypographyP } from '@/components/typography-components';

export const Part4: React.FC = () => {
  return (
    <div>
      <TypographyH2>Fact</TypographyH2>
      <TypographyP>
        Every test method in xUnit is decorated with either a <strong>Fact</strong> or a <strong>Theory</strong>{' '}
        attribute, which are used by xUnit to discover tests in our solution.
      </TypographyP>
      <TypographyP>
        Theories are beyond the scope of this guide. For now, it’s enough to mention that they’re used to write
        parameterized tests. In this chapter, we will be focusing on simple Facts.
      </TypographyP>
      <TypographyH3>Defining Test Cases</TypographyH3>
      <TypographyP>
        The behaviors we test are often referred to as test cases. When defining test cases, we follow a simple pattern:
      </TypographyP>
      <TypographyList>
        <li>
          <strong>Given</strong> these conditions
        </li>
        <li>
          <strong>When</strong> this action is performed
        </li>
        <li>
          <strong>Then</strong> this result will occur
        </li>
      </TypographyList>

      <TypographyP>
        The Given/When/Then pattern is more often referred to as <strong>AAA</strong>:
      </TypographyP>
      <TypographyList>
        <li>
          <strong>Arrange</strong> the initial state
        </li>
        <li>
          <strong>Act</strong> on the behavior
        </li>
        <li>
          <strong>Assert</strong> the result
        </li>
      </TypographyList>
      <TypographyP>
        I prefer calling it the Given/When/Then pattern as it seems more natural, but they’re essentially the same
        thing.
      </TypographyP>
    </div>
  );
};
