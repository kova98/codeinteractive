import { Button } from './ui/button';

import { Space_Grotesk } from 'next/font/google';
import DemoVideo from '@/components/demo-video';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'] });

export const Hero = () => {
  return (
    <section className="container flex flex-col justify-center items-center min-h-screen py-20 md:py-32 gap-10">
      <div className="text-center space-y-6">
        <main className="text-5xl md:text-6xl font-bold">
          <h1 className={'inline ' + spaceGrotesk.className}>
            <span className="inline bg-[#3841e3] text-transparent bg-clip-text">Interactive</span> .NET tutorials
          </h1>
        </main>

        <p className="text-xl text-muted-foreground md:w-10/12 mx-auto">
          Learn .NET the easy way with hands-on interactive tutorials.
        </p>

        <div className="space-y-4 md:space-y-0 md:space-x-4">
          <Button asChild className="w-full md:w-1/3 mx-auto">
            <a href={'/coming-soon'}>Get Started</a>
          </Button>
        </div>
      </div>

      <DemoVideo />

      {/*<div className="shadow"></div>*/}
    </section>
  );
};
