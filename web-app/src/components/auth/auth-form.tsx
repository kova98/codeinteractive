'use client';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Icons } from '@/components/icons';
import { LoadingSpinner } from '@/components/loading-spinner';
import React from 'react';
import { useRouter } from 'next/navigation';
import { AuthService } from '@/lib/auth-service';

interface AuthFormProps extends React.ComponentPropsWithoutRef<'div'> {
  mode: 'sign-in' | 'sign-up';
}

export function AuthForm({ mode, className, ...props }: AuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);
  const router = useRouter();

  const title = mode === 'sign-in' ? 'Sign In' : 'Ready to start your learning journey?';
  const buttonText = mode === 'sign-in' ? 'Sign In with Email' : 'Sign Up with Email';
  const altLink = mode === 'sign-in' 
    ? { text: "Don't have an account?", href: '/auth/sign-up', label: 'Sign up' }
    : { text: 'Already have an account?', href: '/auth/sign-in', label: 'Sign in' };

  async function handleOAuth(provider: 'google' | 'github') {
    setIsLoading(true);
    const error = await AuthService.signInWithOAuth(provider);
    if (error) {
      setError(error.message);
      setIsLoading(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    const error = mode === 'sign-in'
      ? await AuthService.signInWithEmail(email, password)
      : await AuthService.signUpWithEmail(email, password);

    if (error) {
      setError(error.message);
      setIsLoading(false);
    } else {
      await router.push('/tutorials');
    }
  }

  return (
    <div className={cn('flex flex-col gap-6 w-auto min-w-96', className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>
            {mode === 'sign-in' ? 'Sign in to your account' : 'Sign up now to access all our courses.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit}>
            <div className="flex flex-col gap-6">
              {error && <div className="text-red-500 text-sm text-center">{error}</div>}

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect="off"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input name="password" type="password" required />
              </div>

              <Button type="submit" disabled={isLoading}>
                {isLoading ? <LoadingSpinner /> : buttonText}
              </Button>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                type="button"
                disabled={isLoading}
                onClick={() => handleOAuth('google')}
              >
                <Icons.google className="mr-2 h-4 w-4" />
                Google
              </Button>
              <Button
                variant="outline"
                className="w-full"
                type="button"
                disabled={isLoading}
                onClick={() => handleOAuth('github')}
              >
                <Icons.gitHub className="mr-2 h-4 w-4" />
                GitHub
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              {altLink.text}{' '}
              <a href={altLink.href} className="underline underline-offset-4">
                {altLink.label}
              </a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
} 