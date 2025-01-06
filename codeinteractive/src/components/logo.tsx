import Image from 'next/image';

export default function Logo() {
  return (
    <a rel="noreferrer noopener" href="/" className="ml-2 flex items-center h-full">
      <Image
        src="/logo-dark.svg"
        width={300}
        height={300}
        alt="logo"
        className="h-full object-contain w-3/4 hidden dark:inline"
        priority
      />
      <Image
        src="/logo-light.svg"
        width={300}
        height={300}
        alt="logo"
        className="h-full object-contain w-3/4 inline dark:hidden"
        priority
      />
    </a>
  );
}
