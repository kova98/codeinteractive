import { Part1 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part1';
import { Part3 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part3';
import { Part2 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part2';
import { Part4 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part4';
import { Part5 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part5';
import { Part6 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part6';
import { Chapter, Step } from '@/lib/models';

export const chapters: Chapter[] = [
  {
    value: 1,
    label: 'Chapter 1: Introduction',
  },
  {
    value: 2,
    label: 'Chapter 2: Getting Started',
  },
  {
    value: 3,
    label: 'Chapter 3: Basic Concepts',
  },
  {
    value: 4,
    label: 'Chapter 4: Advanced Topics',
  },
  {
    value: 5,
    label: 'Chapter 5: Conclusion',
  },
];

export const parts: Step[] = [
  {
    id: 1,
    chapter: 1,
    part: 1,
    label: '1.1. Benefits Of Unit Testing',
    comp: <Part1 />,
    canRun: false,
    openFile: 'README.md',
  },
  {
    id: 2,
    chapter: 1,
    part: 2,
    label: '1.2. Example Project',
    comp: <Part2 />,
    canRun: false,
    openFile: 'Cars/CarService.cs',
  },
  {
    id: 3,
    chapter: 1,
    part: 3,
    label: '1.3. The Testing Framework — xUnit',
    comp: <Part3 />,
    canRun: false,
    openFile: 'Cars.Test/UnitTest1.cs',
  },
  {
    id: 4,
    chapter: 1,
    part: 4,
    label: '1.4. Facts',
    comp: <Part4 />,
    canRun: false,
    openFile: 'Cars.Test/UnitTest1.cs',
  },
  {
    id: 5,
    chapter: 1,
    part: 5,
    label: '1.5. Your First Test',
    comp: <Part5 />,
    canRun: true,
    openFile: 'Cars.Test/CarServiceTests.cs',
  },
  {
    id: 6,
    chapter: 1,
    part: 6,
    label: '1.6. Detecting Regressions',
    comp: <Part6 />,
    canRun: true,
    openFile: 'Cars/CarService.cs',
  },
];
