'use client';

// Site header in the BAS New Look: logo, the main sections, search, the
// light/dark switch and Donate. Phones get the logo, search, the switch, Donate
// and a menu (on screens under 350px the switch moves into the menu). It saves the reader's choice as data-theme on <html> (read
// back before the page paints by the script in app/layout.js).

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';

const mainLinks = [
  { name: 'News', path: '/news' },
  { name: 'Education', path: '/education' },
  { name: 'Events', path: '/events' },
  { name: 'Directory', path: '/directory' },
  { name: 'Podcast', path: '/podcast' },
  { name: 'About', path: '/about' },
];

// Shown in the phone menu after the main sections.
const moreLinks = [
  { name: 'Writers', path: '/authors' },
  { name: 'Resources', path: '/resources' },
  { name: 'Subscribe', path: '/subscribe' },
  { name: 'FAQ', path: '/faq' },
  { name: 'Contact', path: '/contact' },
];

function toggleTheme() {
  const root = document.documentElement;
  const current = root.dataset.theme || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = current === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('bas-theme', next); } catch { /* private mode */ }
}

function ThemeButton({ className = '' }) {
  return (
    <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark mode" title="Light or dark mode"
      className={`nl-round !border-[var(--nl-line)] ${className}`}>
      <Moon size={18} className="th-moon" aria-hidden="true" />
      <Sun size={18} className="th-sun" aria-hidden="true" />
    </button>
  );
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 flex-none" aria-label="Bitcoin Africa Story home">
      <Image src="/assets/basb.png" alt="" width={28} height={38} priority className="w-[26px] h-[36px] object-contain" />
      <span className="text-[12px] leading-[1.02] font-bold tracking-tight">BITCOIN<br />AFRICA<br />STORY</span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || '/';
  const isActive = (path) => pathname === path || pathname.startsWith(`${path}/`);

  // Close the phone menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="nl-head fixed top-0 left-0 right-0 z-50">
      <nav aria-label="Main" className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center gap-2 sm:gap-4 lg:gap-7">
        <Logo />

        <div className="hidden lg:flex items-center gap-6 ml-2">
          {mainLinks.map((link) => (
            <Link key={link.path} href={link.path} className="nav" aria-current={isActive(link.path) ? 'page' : undefined}>
              {link.name}
            </Link>
          ))}
        </div>

        <form role="search" action="/search" method="get" className="hsearch hidden xl:flex ml-auto w-[230px]">
          <Search size={16} aria-hidden="true" className="flex-none" />
          <input type="search" name="q" placeholder="Search stories" aria-label="Search stories, people and places" />
        </form>

        <div className="flex items-center sm:gap-2 ml-auto xl:ml-0 max-sm:-mr-2.5">
          <Link href="/search" aria-label="Search" className="nl-round !border-0 !bg-transparent xl:hidden"><Search size={20} /></Link>
          <ThemeButton className="max-[349px]:hidden max-sm:!border-0 max-sm:!bg-transparent" />
          <Link href="/donate" className="nl-btn max-sm:ml-1 !min-h-10 !px-4 sm:!min-h-11 sm:!px-5 !text-sm sm:!text-[15px]" aria-current={isActive('/donate') ? 'page' : undefined}>Donate</Link>
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="site-menu" aria-label={open ? 'Close menu' : 'Open menu'}
            className="nl-round !border-0 !bg-transparent lg:hidden">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && (
        <>
          <div className="fixed inset-0 top-16 bg-black/40 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
          <div id="site-menu" className="menu absolute left-3 right-3 top-[68px] p-2 lg:hidden max-h-[calc(100vh-84px)] overflow-y-auto">
            {[...mainLinks, ...moreLinks].map((link) => (
              <Link key={link.path} href={link.path} onClick={() => setOpen(false)} aria-current={isActive(link.path) ? 'page' : undefined}>
                {link.name}
              </Link>
            ))}
            <button type="button" onClick={toggleTheme}
              className="w-full min-[350px]:hidden flex items-center justify-between gap-3 px-[14px] py-[10px] mt-1 rounded-[10px] border-t border-[var(--nl-line)] text-[15px] font-medium">
              Light or dark mode
              <span className="flex items-center"><Moon size={18} className="th-moon" aria-hidden="true" /><Sun size={18} className="th-sun" aria-hidden="true" /></span>
            </button>
          </div>
        </>
      )}
    </header>
  );
}
