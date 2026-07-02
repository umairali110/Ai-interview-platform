'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/dashboard', label: 'New Interview' },
    { href: '/history', label: 'History' },
  ];

  return (
    <nav className="border-b bg-white px-6 py-4">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        
        {/* Logo */}
        <Link href="/dashboard" className="text-xl font-bold">
          🎯 AI Interview
        </Link>

        {/* Links */}
        <div className="flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-sm font-medium transition-colors hover:text-black ${
                pathname === link.href
                  ? 'text-black border-b-2 border-black pb-1'
                  : 'text-gray-500'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Clerk user avatar + sign out */}
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </nav>
  );
}