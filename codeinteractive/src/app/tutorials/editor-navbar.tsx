'use client';

import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from '@/components/ui/navigation-menu';

import { useTheme } from 'next-themes';
import { OptionsMenu } from '@/components/options-menu';
import { ModeToggle } from '@/components/mode-toggle';
import * as React from 'react';
import { FeedbackButton } from '@/components/feedback-button';

export const EditorNavbar = () => {
  const theme = useTheme();

  return (
    <header className="top-0 z-40 w-full bg-white dark:border-b-slate-700 dark:bg-background">
      <NavigationMenu className="mx-auto">
        <NavigationMenuList className="h-14 px-4 w-screen flex justify-center items-center">
          <NavigationMenuItem className="absolute left-5 flex">
            <a rel="noreferrer noopener" href="/" className="ml-2 flex items-center h-full">
              {theme.theme === 'dark' ? (
                <img src="/logo-dark.svg" alt="logo" className="h-full object-contain w-3/4" />
              ) : (
                <img src="/logo-light.svg" alt="logo" className="h-full object-contain w-3/4" />
              )}
            </a>
          </NavigationMenuItem>

          <div className={'absolute right-5 flex gap-2 items-center justify-center'}>
            <FeedbackButton />
            <OptionsMenu className="p-10" />
            <ModeToggle />
          </div>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
};
