import { Button } from './ui/button';

export const Footer = () => {
  return (
    <footer className="border-t w-full">
      <div className="flex flex-col md:flex-row items-center justify-center py-4 text-center text-balance text-sm leading-loose text-muted-foreground gap-2">
        <Button variant="link" asChild>
          <a href="/feedback">Give Feedback</a>
        </Button>
        <Button variant="link" asChild>
          <a href="https://www.linkedin.com/company/code-interactive-dev">Follow us on LinkedIn</a>
        </Button>
        <Button variant="link" asChild>
          <a href="https://discord.gg/8cjdxhUw">Join our Discord</a>
        </Button>
        <Button variant="link" asChild>
          <a href="/privacy">Privacy Policy</a>
        </Button>
        <Button variant="link" asChild>
          <a href="/terms">Terms of Service</a>
        </Button>
      </div>
    </footer>
  );
};
