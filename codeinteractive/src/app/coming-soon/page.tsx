import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/Navbar';

export default function Component() {
  return (
    <>
      <Navbar />
      <div className="flex flex-col items-center justify-center h-[calc(100vh-74px)] bg-background text-foreground">
        <div className="max-w-md w-full space-y-6 px-4 sm:px-0">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight">Coming Soon</h1>
            <p className="mt-3 text-muted-foreground">
              Code Interactive is launching soon. <br />
              Subscribe to get notified!
            </p>
          </div>
          <form className="flex gap-2">
            <Input type="email" placeholder="Enter your email" className="flex-1" />
            <Button type="submit">Subscribe</Button>
          </form>
        </div>
      </div>
    </>
  );
}
