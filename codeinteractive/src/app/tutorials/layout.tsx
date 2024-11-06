import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import AuthButton from '@/components/header-auth';

export default async function Layout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect('/auth/sign-in');
  }

  return (
    <div>
      <AuthButton />
      {children}
    </div>
  );
}
