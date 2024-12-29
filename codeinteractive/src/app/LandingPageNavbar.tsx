'use client';

import { useState } from 'react';
import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from '@/components/ui/navigation-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

import { buttonVariants } from '../components/ui/button';
import { Menu } from 'lucide-react';
import { AuthButton } from '@/app/header-auth';
import { ModeToggle } from '@/components/mode-toggle';
import { useTheme } from 'next-themes';
import { Badge } from '@/components/ui/badge';

interface RouteProps {
  href: string;
  label: string;
}

const routeList: RouteProps[] = [
  {
    href: '#features',
    label: 'Features',
  },
  {
    href: '/tutorials',
    label: 'Courses',
  },
];

export const LandingPageNavbar = () => {
  const theme = useTheme();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white dark:border-b-slate-700 dark:bg-background">
      <NavigationMenu className="mx-auto">
        <NavigationMenuList className="container h-14 px-4 w-screen flex justify-center items-center">
          {/* mobile */}
          <div className="flex md:hidden absolute left-5">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger className="px-2">
                <Menu className="h-6 w-6" />
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>
                    <a className={'flex align-middle justify-center'} href="/">
                      {' '}
                      {theme.resolvedTheme === 'dark' ? (
                        <img src="/logo-dark.svg" alt="logo" className="h-full object-contain w-3/4" />
                      ) : (
                        <img src="/logo-light.svg" alt="logo" className="h-full object-contain w-1/2" />
                      )}
                    </a>
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col justify-center items-center gap-2 mt-4">
                  {routeList.map(({ href, label }: RouteProps) => (
                    <a
                      rel="noreferrer noopener"
                      key={label}
                      href={href}
                      onClick={() => setIsOpen(false)}
                      className={buttonVariants({ variant: 'ghost' })}
                    >
                      {label}
                    </a>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
          </div>

          {/* desktop */}
          <NavigationMenuItem className="absolute left-5 hidden md:flex ">
            <a rel="noreferrer noopener" href="/" className="ml-2 flex items-center h-full">
              {theme.resolvedTheme === 'dark' ? (
                <img src="/logo-dark.svg" alt="logo" className="h-full object-contain w-3/4" />
              ) : (
                <img src="/logo-light.svg" alt="logo" className="h-full object-contain w-3/4" />
              )}
              {/*<Badge variant={'destructive'}>beta</Badge>*/}
              <Badge className="absolute right-5 top-0 bg-yellow-500 font-semibold text-black">beta</Badge>
            </a>
          </NavigationMenuItem>

          <NavigationMenuItem className="hidden md:flex gap-2">
            {routeList.map((route: RouteProps, i) => (
              <a
                rel="noreferrer noopener"
                href={route.href}
                key={i}
                className={`text-[17px] ${buttonVariants({
                  variant: 'ghost',
                })}`}
              >
                {route.label}
              </a>
            ))}
          </NavigationMenuItem>

          <div className={'absolute right-5 flex gap-2 items-center justify-center'}>
            <AuthButton />
            <ModeToggle className="p-10" />
          </div>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
};
