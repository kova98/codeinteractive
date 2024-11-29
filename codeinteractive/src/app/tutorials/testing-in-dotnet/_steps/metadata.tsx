import { Chapter, Step } from '@/lib/models';

export const chapters: Chapter[] = [
  {
    value: 1,
    label: 'Chapter 1: Introduction',
  },
  {
    value: 2,
    label: 'Chapter 2: Mocking Dependencies',
  },
  {
    value: 3,
    label: 'Chapter 3: Parameterizing Tests',
  },
  {
    value: 4,
    label: 'Chapter 4: Testing for exceptions',
  },
  {
    value: 5,
    label: 'Chapter 5: Working with Untestable Code',
  },
  {
    value: 6,
    label: 'Chapter 6: Writing Elegant Assertions',
  },
];

export const parts: Step[] = [
  {
    id: 1,
    chapter: 1,
    part: 1,
    label: '1.1. Benefits Of Unit Testing',
    canRun: false,
    openFile: 'README.md',
  },
  {
    id: 2,
    chapter: 1,
    part: 2,
    label: '1.2. Example Project',
    canRun: false,
    openFile: 'Cars/CarService.cs',
  },
  {
    id: 3,
    chapter: 1,
    part: 3,
    label: '1.3. The Testing Framework — xUnit',
    canRun: false,
    openFile: 'Cars.Test/UnitTest1.cs',
  },
  {
    id: 4,
    chapter: 1,
    part: 4,
    label: '1.4. Facts',
    canRun: false,
    openFile: 'Cars.Test/UnitTest1.cs',
  },
  {
    id: 5,
    chapter: 1,
    part: 5,
    label: '1.5. Your First Test',
    canRun: true,
    openFile: 'Cars.Test/CarServiceTests.cs',
  },
  {
    id: 6,
    chapter: 1,
    part: 6,
    label: '1.6. Detecting Regressions',
    canRun: true,
    openFile: 'Cars/CarService.cs',
  },
  {
    id: 7,
    chapter: 2,
    part: 1,
    label: '2.1. Mocks',
    canRun: true,
    openFile: 'Shop/ProductService.cs',
  },
  {
    id: 8,
    chapter: 2,
    part: 2,
    label: '2.2. Setting up Mocks',
    canRun: true,
    openFile: 'Shop/ProductService.cs',
  },
  {
    id: 9,
    chapter: 2,
    part: 3,
    label: '2.3. Initializing Mocks Inside Constructor',
    canRun: true,
    openFile: 'Shop/ProductService.cs',
  },
  {
    id: 10,
    chapter: 2,
    part: 4,
    label: '2.4. Testing Behavior Inside Try/Catch',
    canRun: true,
    openFile: 'Shop/ProductService.cs',
  },
  {
    id: 11,
    chapter: 2,
    part: 5,
    label: '2.5. Testing Method Calls',
    canRun: true,
    openFile: 'Shop/ProductService.cs',
  },
  {
    id: 12,
    chapter: 2,
    part: 6,
    label: '2.6. Testing Method Call Parameters',
    canRun: true,
    openFile: 'Shop/ProductService.cs',
  }
];
