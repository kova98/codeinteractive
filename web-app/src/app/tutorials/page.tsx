import { tutorialSections } from '@/app/tutorials/_data';
import { Button } from '@/components/ui/button';
import { FeedbackButton } from '@/components/feedback-button';
import Identifier from '@/components/identifier';
import TutorialCard from '@/app/tutorials/tutorial-card';
import { Footer } from '@/components/Footer';

export default function Tutorials() {
  function title(title: string, description: string) {
    return (
      <div className={'pt-24 pb-8 text-center'}>
        <h1 className="scroll-m-20 text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-base text-muted-foreground"> {description}</p>
      </div>
    );
  } 

  return (
    <div className="min-h-screen flex flex-col">
      <Identifier />

      {tutorialSections.map((section) => (
        <div key={section.title} className={'flex flex-col w-full items-center gap-4'}>
          {title(section.title, section.description)}
          {section.tutorials.map((tutorial) => (
            <TutorialCard key={tutorial.title} tutorial={tutorial} />
          ))}
        </div>
      ))}

      <div className="w-full max-w-2xl mx-auto py-20 text-center space-y-6">
        
      {title('Looking for Something Specific?', "We're constantly adding new tutorials based on community feedback. ")}
      <div className="flex gap-4 justify-center items-center">
        <FeedbackButton>
            <Button size="lg">
              Request a Tutorial
            </Button>
          </FeedbackButton>
        </div>
      </div>

      <div className={'p-24'}></div>

      <Footer />
    </div>
  );
}
