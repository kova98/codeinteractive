import { Button } from './ui/button';

import DemoVideo from '@/components/demo-video';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
// import FeaturesPage from '@/components/features';

export const Hero = () => {
  return (
    <div className="container flex flex-col justify-center items-center min-h-screen py-20 md:py-32 gap-10">
      <div className="text-center space-y-6">
        {/*<div*/}
        {/*  style={{*/}
        {/*    display: 'flex',*/}
        {/*    justifyContent: 'center',*/}
        {/*  }}*/}
        {/*>*/}
        {/*  <Image src={'favicon.svg'} alt={'logo'} width={'100'} height={'100'} />*/}
        {/*</div>*/}
        <main className="text-5xl md:text-6xl font-extrabold">
          {/*<h1 className={'inline ' + spaceGrotesk.className}>*/}
          <h1 className={'inline'}>
            Learn .NET the<span className="inline bg-[#3841e3] text-transparent bg-clip-text"> Fun </span> Way
          </h1>
        </main>

        <p className="text-2xl md:text-3xl text-muted-foreground md:w-10/12 mx-auto">
          Hands-on, Addictive, Interactive Tutorials
        </p>

        <div className="space-y-4 md:space-y-0 md:space-x-4">
          <Button asChild className="mt-10 w-full md:w-1/3 mx-auto md:scale-125">
            <a href={'/tutorials'}>Start Learning</a>
          </Button>
        </div>
      </div>

      <DemoVideo />

      {/*<FeaturesPage />*/}
    </div>
  );
};
