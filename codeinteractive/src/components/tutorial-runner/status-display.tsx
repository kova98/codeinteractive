import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

export interface TestSummary {
  failed: number;
  passed: number;
  skipped: number;
  total: number;
  duration: string;
}

export interface TestError {
  testName: string;
  duration: string;
  errorMessage: string;
  stackTrace: string;
}

export interface TestResult {
  status: 'Passed' | 'Failed' | ''; // Can be 'Passed', 'Failed', or an empty string for unknown status
  summary: TestSummary;
  errors: TestError[];
}

export function StatusDisplay({ testResult }: { testResult: TestResult }) {
  return testResult.status === 'Passed' ? (
    <div className="font-bold">{'✅ Passed!'}</div>
  ) : (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="font-bold" variant="link">
          ❌ Failed!
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        {testResult.errors.length > 0 && (
          <div className="w-full">
            {testResult.errors.map((error, index) => (
              <div>
                <div className="font-bold">❌ {error.testName}</div>
                <div className="text-sm ml-7">{error.errorMessage}</div>
              </div>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );

  // <div className="flex flex-col items-center justify-center w-full h-full space-y-4">
  //   <div className="font-bold">{testResult.status === 'Passed' ? '✔ Passed!' : '❌ Failed!'}</div>
  //   <div className="text-lg">
  //     {testResult.summary.passed} passed, {testResult.summary.failed} failed, {testResult.summary.skipped} skipped
  //   </div>
  //   <div className="text-lg">Duration: {testResult.summary.duration}</div>
  //   {testResult.errors.length > 0 && (
  //     <div className="w-full">
  //       <ul>
  //         {testResult.errors.map((error, index) => (
  //           <li>
  //             <div className="text-lg font-bold">{error.testName}</div>
  //             <div className="text-sm">{error.errorMessage}</div>
  //           </li>
  //         ))}
  //       </ul>
  //     </div>
  //   )}
  // </div>
}

export function parseDotNetTestOutput(output) {
  const result: TestResult = {
    status: '', // 'Passed' or 'Failed'
    summary: {
      failed: 0,
      passed: 0,
      skipped: 0,
      total: 0,
      duration: '',
    },
    errors: [],
  };

  // Check if output contains "Failed!" or "Passed!" for status
  if (output.includes('Failed!')) {
    result.status = 'Failed';
  } else if (output.includes('Passed!')) {
    result.status = 'Passed';
  }

  // Parse the test summary line
  const summaryLine = output.match(
    /(Passed|Failed)! - Failed:\s+(\d+), Passed:\s+(\d+), Skipped:\s+(\d+), Total:\s+(\d+), Duration:\s+([\w\s<=>]+)/
  );
  if (summaryLine) {
    result.summary.failed = parseInt(summaryLine[2], 10);
    result.summary.passed = parseInt(summaryLine[3], 10);
    result.summary.skipped = parseInt(summaryLine[4], 10);
    result.summary.total = parseInt(summaryLine[5], 10);
    result.summary.duration = summaryLine[6].trim();
  }

  // Parse each failed test's details
  if (result.status === 'Failed') {
    const errorPattern =
      /\[FAIL\]\n\s*Failed\s+([^\[]+)\s+\[(\d+ ms)\]\n\s*Error Message:\n\s+([\s\S]+?)\n\s*Stack Trace:\n\s+([\s\S]+?)(?=\n\n|Failed!|$)/g;
    const errorMatches = [...output.matchAll(errorPattern)];

    errorMatches.forEach((match) => {
      result.errors.push({
        testName: match[1].trim(),
        duration: match[2].trim(),
        errorMessage: match[3].trim(),
        stackTrace: match[4].trim(),
      });
    });
  }

  return result;
}
