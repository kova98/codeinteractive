import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import Image from 'next/image';
import { tutorials } from '@/app/tutorials/_data';
import { Button } from '@/components/ui/button';
import { TypographyH1 } from '@/components/typography-components';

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

        <Button asChild size={'lg'} variant="default">
          <Link href={tutorial.href}>Start</Link>
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className={'container flex flex-col items-center'}>
      <div className={'py-20'}>
        <TypographyH1>Tutorials</TypographyH1>
      </div>

      <TutorialCard key={tutorials[0].title} tutorial={tutorials[0]} />

      {/*{tutorials.map((tutorial) => (*/}
      {/*  <TutorialCard key={tutorial.title} tutorial={tutorial} />*/}
      {/*))}*/}
    </div>
  );
}
