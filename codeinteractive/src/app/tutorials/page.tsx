import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { tutorials } from '@/app/tutorials/_data';
import StartButton from '@/app/tutorials/start-button';
import { Button } from '@/components/ui/button';
import { FeedbackButton } from '@/components/feedback-button';
import Identifier from '@/components/identifier';

export default function Tutorials() {
  const TutorialCard: React.FC = ({ tutorial }) => (
    <Card className={'lg:w-1/2 w-full'}>
      <CardContent className="flex gap-6 items-center p-3">
        <Image
          src={tutorial.imageSrc}
          alt={tutorial.title + ' thumbnail'}
          width={100}
          height={100}
          objectFit={'contain'}
          className="rounded-xl"
        />
        <div className="flex flex-col flex-1 space-y-2">
          <CardTitle>{tutorial.title}</CardTitle>
          <CardDescription>{tutorial.subtitle}</CardDescription>
        </div>

        <StartButton tutorialUrl={tutorial.href} />
      </CardContent>
    </Card>
  );

  return (
    <div className={'container flex flex-col items-center'}>
      <Identifier />
      <div className={'py-20 text-center'}>
        <h2 className={'font-bold text-5xl'}>Tutorials</h2>
        <h3 className={'pt-1 text-xl text-muted-foreground'}>New tutorials coming soon.</h3>
      </div>
      <TutorialCard key={tutorials[0].title} tutorial={tutorials[0]} />

      <FeedbackButton>
        <Button className={'mt-20'} variant="secondary">
          Request Tutorial
        </Button>
      </FeedbackButton>
      {/*{tutorials.map((tutorial) => (*/}
      {/*  <TutorialCard key={tutorial.title} tutorial={tutorial} />*/}
      {/*))}*/}
    </div>
  );
}
