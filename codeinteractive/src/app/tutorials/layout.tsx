import { EditorNavbar } from '@/app/tutorial/editor-navbar';
import AnonAuth from '@/components/anon-auth';

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <AnonAuth />
      <EditorNavbar />

      {children}
    </div>
  );
}
