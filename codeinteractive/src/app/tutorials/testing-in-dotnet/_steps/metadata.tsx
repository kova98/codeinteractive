import { Chapter, CheckType, Step } from '@/lib/models';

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
];

export const parts: Step[] = [
  {
    id: 1,
    chapter: 1,
    part: 1,
    label: '1.1. Benefits Of Unit Testing',
    canRun: false,
    openFile: 'README.md',
    submitCmd: [],
    checks: [],
  },
  {
    id: 2,
    chapter: 1,
    part: 2,
    label: '1.2. Example Project',
    canRun: false,
    openFile: 'Cars/CarService.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 3,
    chapter: 1,
    part: 3,
    label: '1.3. The Testing Framework — xUnit',
    canRun: false,
    openFile: 'Cars.Test/UnitTest1.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 4,
    chapter: 1,
    part: 4,
    label: '1.4. Facts',
    canRun: false,
    openFile: 'Cars.Test/UnitTest1.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 5,
    chapter: 1,
    part: 5,
    label: '1.5. Your First Test',
    canRun: true,
    openFile: 'Cars.Test/CarServiceTests.cs',
    submitCmd: ['dotnet', 'test', 'Cars.Test'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 6,
    chapter: 1,
    part: 6,
    label: '1.6. Detecting Regressions',
    canRun: true,
    openFile: 'Cars/CarService.cs',
    submitCmd: ['dotnet', 'test', 'Cars.Test'],
    checks: [
      {
        type: CheckType.OutputContains,
        value: 'Cars.Test.CarServiceTests.GetModels_Ford_ReturnsMustang [FAIL]',
        message: 'Expected GetModels_Ford_ReturnsMustang to fail. Did you forget to modify the GetModels method?',
      },
    ],
  },
  {
    id: 7,
    chapter: 2,
    part: 1,
    label: '2.1. Mocks',
    canRun: false,
    openFile: 'Shop/ProductService.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 8,
    chapter: 2,
    part: 2,
    label: '2.2. Setting up Mocks',
    canRun: true,
    openFile: 'Shop.Tests/ProductServiceTests.cs',
    submitCmd: ['dotnet', 'test', 'Shop.Tests'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 9,
    chapter: 2,
    part: 3,
    label: '2.3. Initializing Mocks Inside Constructor',
    canRun: true,
    openFile: 'Shop.Tests/ProductServiceTests.cs',
    submitCmd: [
      'bash',
      '-c',
      `grep -qE \'private readonly IProductRepository _productRepo;\' Shop.Tests/ProductServiceTests.cs && \
       grep -qE \'private readonly ProductService _productService;\' Shop.Tests/ProductServiceTests.cs && \
       grep -qE \'public ProductServiceTests\(\)' Shop.Tests/ProductServiceTests.cs && \
       echo "[Refactored]" && \
       dotnet test Shop.Tests || exit 1`,
    ],
    checks: [
      {
        type: CheckType.TestPasses,
      },
      {
        type: CheckType.OutputContains,
        value: '[Refactored]',
        message: 'Refactor the code as described before submitting. ',
      },
    ],
  },
  {
    id: 10,
    chapter: 2,
    part: 4,
    label: '2.4. Testing Behavior Inside Try/Catch',
    canRun: true,
    openFile: 'Shop.Tests/ProductServiceTests.cs',
    submitCmd: ['dotnet', 'test', 'Shop.Tests'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 11,
    chapter: 2,
    part: 5,
    label: '2.5. Testing Method Calls',
    canRun: true,
    openFile: 'Shop.Tests/ProductServiceTests.cs',
    submitCmd: [
      'bash',
      '-c',
      `grep -qE \'public async Task ProcessOrder_Success_CallsProductUpdated()\' Shop.Tests/ProductServiceTests.cs && \
       echo "[Added]" && \
       dotnet test Shop.Tests || exit 1`,
    ],
    checks: [
      {
        type: CheckType.TestPasses,
      },
      {
        type: CheckType.OutputContains,
        value: '[Added]',
        message: 'Try adding the test before submitting.',
      },
    ],
  },
  {
    id: 12,
    chapter: 2,
    part: 6,
    label: '2.6. Testing Method Call Parameters',
    canRun: true,
    openFile: 'Shop.Tests/ProductServiceTests.cs',
    submitCmd: ['dotnet', 'test', 'Shop.Tests'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 13,
    chapter: 3,
    part: 1,
    label: '3.1. Introduction',
    canRun: false,
    openFile: 'Cars/CarService.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 14,
    chapter: 3,
    part: 2,
    label: '3.2. Theories - Inline Data',
    canRun: true,
    openFile: 'Cars.Test/CarServiceTests.cs',
    submitCmd: [
      'bash',
      '-c',
      `grep -qE '(\\[InlineData\\("Mercedes")' Cars.Test/CarServiceTests.cs &&  \
       grep -qE '(\\[InlineData\\("BMW")' Cars.Test/CarServiceTests.cs &&  \
       echo "[Added]" && \
       dotnet test Cars.Test || exit 1`,
    ],
    checks: [
      {
        type: CheckType.TestPasses,
      },
      {
        type: CheckType.OutputContains,
        value: '[Added]',
        message: 'Add the InlineData attributes for BMW and Mercedes.',
      },
    ],
  },
  {
    id: 15,
    chapter: 3,
    part: 3,
    label: '3.3. Member Data',
    canRun: true,
    openFile: 'Cars.Test/CarServiceTests.cs',
    submitCmd: [
      'bash',
      '-c',
      `grep -qE '(\\[MemberData)' Cars.Test/CarServiceTests.cs &&  \
       echo "[Added]" && \
       dotnet test Cars.Test || exit 1`,
    ],
    checks: [
      {
        type: CheckType.TestPasses,
      },
      {
        type: CheckType.OutputContains,
        value: '[Added]',
        message: 'Add the MemberData attribute as shown in the example.',
      },
    ],
  },
  {
    id: 16,
    chapter: 3,
    part: 4,
    label: '3.4. Class Data',
    canRun: true,
    openFile: 'Cars.Test/CarServiceTests.cs',
    submitCmd: [
      'bash',
      '-c',
      `grep -qE '(\\[ClassData)' Cars.Test/CarServiceTests.cs &&  \
       echo "[Added]" && \
       dotnet test Cars.Test || exit 1`,
    ],
    checks: [
      {
        type: CheckType.TestPasses,
      },
      {
        type: CheckType.OutputContains,
        value: '[Added]',
        message: 'Add the ClassData attribute as shown in the example.',
      },
    ],
  },
  {
    id: 17,
    chapter: 4,
    part: 1,
    label: '4.1. Introduction',
    canRun: false,
    openFile: 'Cars/CarService.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 18,
    chapter: 4,
    part: 2,
    label: '4.2. Testing Synchronous Methods',
    canRun: true,
    openFile: 'Cars/CarService.cs',
    submitCmd: ['dotnet', 'test', 'Cars.Test'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 19,
    chapter: 4,
    part: 3,
    label: '4.3. Testing Asynchronous Methods',
    canRun: true,
    openFile: 'Cars/CarService.cs',
    submitCmd: ['dotnet', 'test', 'Cars.Test'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 20,
    chapter: 4,
    part: 4,
    label: '4.4. Testing Code Inside try/catch',
    canRun: true,
    openFile: 'Cars/CarService.cs',
    submitCmd: ['dotnet', 'test', 'Cars.Test'],
    checks: [
      {
        type: CheckType.TestPasses,
      },
    ],
  },
  {
    id: 21,
    chapter: 5,
    part: 1,
    label: '5.1. Inversion Of Control',
    canRun: false,
    openFile: 'Shop/ProductService.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 22,
    chapter: 5,
    part: 2,
    label: '5.2. Refactoring For Testability',
    canRun: false,
    openFile: 'Shop/ProductService.cs',
    submitCmd: [],
    checks: [],
  },
  {
    id: 23,
    chapter: 5,
    part: 3,
    label: '5.3. Mocking The Dependency',
    canRun: false,
    openFile: 'Shop.Tests/ProductServiceTests.cs',
    submitCmd: [],
    checks: [],
  },
];
