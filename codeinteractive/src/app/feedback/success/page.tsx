import { Button } from '@/components/ui/button';
import { EditorNavbar } from '@/app/tutorials/editor-navbar';
import React from 'react';

export default function FeedbackForm() {
  return (
    <>
      <EditorNavbar />
      <div className="flex flex-col h-screen gap-16 items-center justify-center">
        <h1 className="text-4xl font-bold">Thank You!</h1>
        <Button asChild>
          <a href="/tutorials">Back to Tutorials</a>
        </Button>
      </div>
    </>
  );
}
