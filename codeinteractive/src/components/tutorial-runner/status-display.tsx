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

export interface SubmitResult {
  success: boolean;
  errors: string[];
  testResult?: TestResult;
}

export interface TestResult {
  status: 'Passed' | 'Failed' | '';
  summary: TestSummary;
  errors: TestError[];
  rawOutput?: string;
}

export function StatusDisplay({ testResult }: { testResult: TestResult | null }) {
  if (testResult == null) {
    return null;
  }

  return testResult.status === 'Passed' ? (
    <div className="font-bold">{'✅ Tests Passed!'}</div>
  ) : (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="font-bold" variant="link">
          ❌ Tests Failed! (click for details)
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        {testResult.errors.length > 0 && (
          <div className="w-full">
            {testResult.errors.map((error, index) => (
              <div key={index}>
                <div className="font-bold">❌ {error.testName}</div>
                <div className="text-sm ml-7">{error.errorMessage}</div>
              </div>
            ))}
          </div>
        )}
        {testResult.errors.length == 0 && (
          <div className="text-sm ml-7">
            <pre className="whitespace-pre-wrap">{testResult.rawOutput}</pre>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

export function parseDotNetTestOutput(output): TestResult {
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
    rawOutput: output,
  };

  // Check if output contains "Failed!" or "Passed!" for status
  if (output.includes('Failed!')) {
    result.status = 'Failed';
  } else if (output.includes('Passed!')) {
    result.status = 'Passed';
  }

  if (output.includes('No test is available')) {
    result.status = 'Failed';
    result.errors.push({
      testName: 'No tests found in the project',
      duration: '',
      errorMessage: 'Did you forget to add them?',
      stackTrace: '',
    });
    return result;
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
