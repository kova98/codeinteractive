import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { EditorNavbar } from '@/app/tutorials/editor-navbar';
import React from 'react';
import { Linkedin, Mail } from 'lucide-react';

export default function FeedbackForm() {
  return (
    <>
      <EditorNavbar />
      <div className=" h-screen flex justify-center items-center p-4">
        <Card>
          {/* Card Header */}
          <CardHeader>
            <CardTitle>Feedback</CardTitle>
            <CardDescription>Thank you for providing your valuable feedback</CardDescription>
          </CardHeader>

          {/* Card Content */}
          <CardContent>
            <form action="/api/feedback" method="POST" className="space-y-4">
              {/* Name Field */}
              <div>
                <Label htmlFor="name" className="block text-sm font-medium">
                  Name
                </Label>
                <Input id="name" name="name" type="text" placeholder="Enter your name" className="mt-1" required />
              </div>

              {/* Email Field */}
              <div>
                <Label htmlFor="email" className="block text-sm font-medium">
                  Email
                </Label>
                <Input id="email" name="email" type="email" placeholder="Enter your email" className="mt-1" required />
              </div>

              {/* Comment Field */}
              <div>
                <Label htmlFor="comment" className="block text-sm font-medium">
                  Comment
                </Label>
                <Textarea
                  id="comment"
                  name="comment"
                  placeholder="Write your comment here..."
                  className="mt-1"
                  required
                />
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full">
                Submit Feedback
              </Button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or contact me via</span>
              </div>
            </div>
            <Button variant="outline" className="w-full" type="button">
              <Linkedin className="mr-2 h-4 w-4" />
              <a href="https://www.linkedin.com/company/code-interactive-dev">LinkedIn</a>
            </Button>
            <Button variant="outline" className="w-full mt-2" type="button">
              <Mail className="mr-2 h-4 w-4" />
              <a href="mailto:roko@codeinteractive.dev">Email</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
