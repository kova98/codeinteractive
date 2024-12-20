import { SignInForm } from '@/app/auth/sign-in/sign-in-form';
import { LandingPageNavbar } from '@/app/LandingPageNavbar';

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col">
      <LandingPageNavbar />
      <div className="flex items-center justify-center flex-1">
        <SignInForm />
      </div>
    </div>
  );
}
