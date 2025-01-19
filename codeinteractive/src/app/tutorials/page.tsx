import { tutorialSections } from '@/app/tutorials/_data';
import { Button } from '@/components/ui/button';
import { FeedbackButton } from '@/components/feedback-button';
import Identifier from '@/components/identifier';
import TutorialCard from '@/app/tutorials/tutorial-card';

export default function Tutorials() {
  return (
    <div className={'container flex flex-col  items-center'}>
      <Identifier />

      {tutorialSections.map((section) => (
        <div key={section.title} className={'flex flex-col w-full items-center gap-4'}>
          <div className={'pt-24 pb-8 text-center'}>
            <h1 className="scroll-m-20 text-3xl font-bold tracking-tight">{section.title}</h1>
            <p className="text-base text-muted-foreground"> {section.description}</p>
          </div>
          {section.tutorials.map((tutorial) => (
            <TutorialCard key={tutorial.title} tutorial={tutorial} />
          ))}
        </div>
      ))}

      <div className={'py-20 text-center'}>
        <h2 className={'font-bold text-3xl'}>Looking for something else?</h2>
      </div>

      <FeedbackButton>
        <Button>Request Tutorial</Button>
      </FeedbackButton>

      <div className={'p-24'}></div>
    </div>
  );
}
