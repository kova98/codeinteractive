import { Button } from './ui/button';

import DemoVideo from '@/components/demo-video';
import FeaturesPage from '@/components/features';

export const Hero = () => {
  return (
    <div className="container flex flex-col justify-center items-center min-h-screen py-20 md:py-32 gap-10">
      <div className="text-center space-y-6">
        <main className="text-5xl md:text-6xl font-extrabold">
          <h1 className={'inline'}>
            Learn .NET the<span className="inline bg-[#0f86fa] text-transparent bg-clip-text"> Fun </span> Way
          </h1>
        </main>

        <p className="text-2xl md:text-3xl text-muted-foreground md:w-10/12 mx-auto">
          Hands-on, Addictive, Interactive Tutorials
        </p>

        <div className="space-y-4 md:space-y-0 md:space-x-4">
          <Button asChild className="mt-10 w-1/3 mx-auto scale-125">
            <a href={'/tutorials'}>Start Learning</a>
          </Button>
        </div>
      </div>

      <DemoVideo />

      <FeaturesPage />

      <footer className="border-t w-full">
        <div className="flex flex-col md:flex-row items-center justify-center py-4 text-center text-balance text-sm leading-loose text-muted-foreground gap-2">
          <Button variant="link" asChild>
            <a href="/feedback">Give Feedback</a>
          </Button>
          <Button variant="link" asChild>
            <a href="https://www.linkedin.com/company/code-interactive-dev">Follow us on LinkedIn</a>
          </Button>
          <Button variant="link" asChild>
            <a href="https://discord.gg/4AxtJ7P4">Join our Discord</a>
          </Button>
        </div>
      </footer>
    </div>
  );
};
