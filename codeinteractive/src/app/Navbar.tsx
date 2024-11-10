'use client';

import { useState } from 'react';
import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from '@/components/ui/navigation-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

import { buttonVariants } from '../components/ui/button';
import { Menu } from 'lucide-react';
import { ModeToggle } from '../components/mode-toggle';
import Image from 'next/image';
import { AuthButton } from '@/app/header-auth';

interface RouteProps {
  href: string;
  label: string;
}

const routeList: RouteProps[] = [
  {
    href: '/coming-soon',
    label: 'Features',
  },
  {
    href: '/coming-soon',
    label: 'Pricing',
  },
  {
    href: '/tutorials',
    label: 'Tutorials',
  },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  return (
    <header className="sticky border-b-[1px] top-0 z-40 w-full bg-white dark:border-b-slate-700 dark:bg-background">
      <NavigationMenu className="mx-auto">
        <NavigationMenuList className="container h-14 px-4 w-screen flex justify-end md:justify-center">
          <NavigationMenuItem className="font-bold flex absolute left-2">
            <a rel="noreferrer noopener" href="/" className="ml-2 font-bold text-xl flex">
              <Image src={`/logo.png`} alt={'logo'} width="32" height="32" className={'mr-3'} />
              Code Interactive
            </a>
          </NavigationMenuItem>

          {/* mobile */}
          <span className="flex md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger className="px-2">
                <Menu className="flex md:hidden h-5 w-5" onClick={() => setIsOpen(true)}>
                  {/*<span className="sr-only">Menu Icon</span>*/}
                </Menu>
              </SheetTrigger>

              <SheetContent side={'left'}>
                <SheetHeader>
                  <SheetTitle className="font-bold text-xl">Code Interactive</SheetTitle>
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
          </span>

          {/* desktop */}
          <header className="sticky border-b-[1px] top-0 z-40 w-full bg-white dark:border-b-slate-700 dark:bg-background">
            <NavigationMenu className="mx-auto">
              <NavigationMenuList className="container h-14 px-4 w-screen flex items-center justify-between">
                {/* Logo on the left */}
                <NavigationMenuItem className="font-bold">
                  <a rel="noreferrer noopener" href="/" className="ml-2 font-bold text-xl flex items-center">
                    <Image src={`/logo.png`} alt={'logo'} width="32" height="32" className={'mr-3'} />
                    Code Interactive
                  </a>
                </NavigationMenuItem>

                {/* Center menu buttons */}
                <nav className="hidden md:flex gap-2 mx-auto">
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
                </nav>

                {/* Auth button on the right */}
                <AuthButton />
              </NavigationMenuList>
            </NavigationMenu>
          </header>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
};
