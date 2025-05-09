import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import { Check } from 'lucide-react';
import { AuthForm } from '@/components/auth/auth-form';

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect('/tutorials');
  }

  return (
    <div className="flex flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
        <div className="space-y-4 text-center mb-8">
          <div className={'pt-12 pb-8 text-center'}>
            <h1 className="scroll-m-20 text-3xl font-bold tracking-tight"> Ready to start your learning journey? </h1>
            <p className="text-base text-muted-foreground">  Sign up now to access all our courses.</p>
          </div>
        </div>
        <div className="w-full max-w-[400px]">
          <AuthForm mode="sign-up" className="w-full" />
        </div>
      </div>
    </div>
  );
}
