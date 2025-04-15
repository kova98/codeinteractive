import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { FailedTest } from '@/lib/api-provider';

export function TestResultDisplay({ errors }: { errors: FailedTest[] }) {
  if (errors.length === 0) {
    return <div className="font-bold">{'✅ Tests Passed!'}</div>;
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button className="font-bold" variant="link">
          ❌ Tests Failed! (click for details)
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto">
        <div className="w-full">
          {errors.map((error, index) => (
            <div key={index}>
              <div className="font-bold">❌ {error.name}</div>
              <div className="text-sm ml-7">
                <pre>{error.message}</pre>
              </div>
              <div className="text-sm ml-7 text-muted-foreground">
                <pre>{error.stackTrace}</pre>
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
