import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import Image from 'next/image';
import { tutorials } from '@/app/tutorials/_data';

export default function Tutorials() {
  const TutorialCard: React.FC = ({ tutorial }) => (
    <Link href={tutorial.href}>
      <Card className={'flex flex-col hover:shadow-lg hover:cursor-pointer'}>
        <CardHeader className={'min-h-0 md:min-h-28'}>
          <CardTitle>{tutorial.title}</CardTitle>
          <CardDescription>{tutorial.subtitle}</CardDescription>
        </CardHeader>
        <div className="flex-grow"></div>
        <CardContent>
          <div className="flex justify-center">
            <Image
              src={tutorial.imageSrc}
              alt={tutorial.title + ' thumbnail'}
              width={500}
              height={500}
              objectFit={'cover'}
              className="rounded-xl"
            />
          </div>
        </CardContent>
      </Card>
    </Link>
  );

  return (
    <div className={'container pt-10'}>
      <div className={'grid grid-cols-4 grid-rows-3 gap-3'}>
        {tutorials.map((tutorial) => (
          <TutorialCard key={tutorial.title} tutorial={tutorial} />
        ))}
      </div>
    </div>
  );
}
