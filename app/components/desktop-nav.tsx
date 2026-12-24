'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  ['/opportunities', 'Explore'],
  ['/dashboard', 'Dashboard'],
  ['/roadmap', 'Roadmap'],
  ['/saved', 'Saved'],
  ['/how-it-works', 'How it works'],
  ['/about', 'About'],
] as const;

export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav className="desktop-nav" aria-label="Primary navigation">
      {links.map(([href, label]) => (
        <Link key={href} href={href} prefetch={false} aria-current={pathname === href ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
