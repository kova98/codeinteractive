import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from '@/components/ui/navigation-menu';

import { OptionsMenu } from '@/components/options-menu';
import { ModeToggle } from '@/components/mode-toggle';
import * as React from 'react';
import { FeedbackButton } from '@/components/feedback-button';
import Logo from '@/components/logo';

export const EditorNavbar = () => {
  return (
    <header className="top-0 z-40 w-full bg-white dark:border-b-slate-700 dark:bg-background">
      <NavigationMenu className="mx-auto">
        <NavigationMenuList className="h-14 px-4 w-screen flex justify-center items-center">
          <NavigationMenuItem className="absolute left-5 flex">
            <Logo />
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
