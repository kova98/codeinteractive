import { LandingPageNavbar } from '@/app/LandingPageNavbar';
import { Footer } from '@/components/Footer';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col">
      <LandingPageNavbar />
      <main className="flex min-h-[calc(100vh-8rem)] items-center justify-center">{children}</main>
      <Footer />
    </div>
  );
}
