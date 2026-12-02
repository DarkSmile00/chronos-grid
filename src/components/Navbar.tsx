import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { ThemeMode } from '../modules/theme';
import { BrandMark } from './BrandMark';

interface NavbarProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenGetStarted: () => void;
  onJumpToShortcuts: () => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  onOpenGetStarted,
  onJumpToShortcuts,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleShortcutsClick = () => {
    setMobileMenuOpen(false);
    onJumpToShortcuts();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 dark:border-zinc-800/90 bg-[#fafafa]/92 dark:bg-[#0a0a0c]/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10">
        {/* Zone 1: Brand mark */}
        <a
          href="#top"
          aria-label="Chronos Grid home"
          className="inline-flex items-center whitespace-nowrap shrink-0 text-zinc-950 dark:text-zinc-50 hover:opacity-85 transition-opacity"
        >
          <BrandMark />
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          <a
            href="#workspace"
            className="whitespace-nowrap shrink-0 py-1 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
          >
            Workspace
          </a>
          <a
            href="#grid-system"
            className="whitespace-nowrap shrink-0 py-1 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
          >
            Grid System
          </a>
          <a
            href="#pricing"
            className="whitespace-nowrap shrink-0 py-1 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
          >
            Pricing
          </a>
          <a
            href="#workspace"
            onClick={handleShortcutsClick}
            className="whitespace-nowrap shrink-0 py-1 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors"
          >
            Shortcuts
          </a>
        </nav>

        {/* Zone 3: Theme toggle + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to Pure Paper light mode' : 'Switch to Deep Graphite dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111115] text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenGetStarted}
            className="inline-flex h-9 items-center justify-center bg-[#f97316] px-4 text-xs font-semibold tracking-tight text-white hover:bg-[#ea580c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get Started
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111115] text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-zinc-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-[#0a0a0c] px-4 py-3"
        >
          <div className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            <a
              href="#workspace"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Workspace
            </a>
            <a
              href="#grid-system"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Grid System
            </a>
            <a
              href="#pricing"
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Pricing
            </a>
            <a
              href="#workspace"
              onClick={handleShortcutsClick}
              className="py-3 hover:text-zinc-950 dark:hover:text-zinc-50"
            >
              Shortcuts
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
