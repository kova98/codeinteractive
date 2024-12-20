import { LandingPageNavbar } from '@/app/LandingPageNavbar';
import { SignUpForm } from '@/app/auth/sign-up/sign-up-form';

export default function Page() {
  return (
    <div className="min-h-screen flex flex-col">
      <LandingPageNavbar />
      <div className="flex items-center justify-center flex-1">
        <SignUpForm />
      </div>
    </div>
  );
}
