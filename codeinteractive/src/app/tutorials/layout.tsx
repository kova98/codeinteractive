import { EditorNavbar } from '@/app/tutorials/editor-navbar';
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
