import { Button } from './ui/button';

import DemoVideo from '@/components/demo-video';
import FeaturesPage from '@/components/features';
import { Footer } from '@/components/Footer';
import { DemoCourseButton } from '@/components/demo-course-button';



export const Hero = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="container flex flex-col justify-center items-center flex-1 py-16 md:py-24 gap-16">
        <div className="text-center space-y-8 max-w-4xl">
          <main className="space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Learn .NET the
              <span className="inline-block bg-[#0f86fa] text-transparent bg-clip-text px-2">Fun</span>
              Way
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mx-auto">
              Hands-on, Addictive, Interactive Tutorials
            </p>
          </main>

            <DemoCourseButton />

        </div>

        <DemoVideo />

        <FeaturesPage />
      </div>

      <Footer />
    </div>
  );
};
