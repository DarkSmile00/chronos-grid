import { useState, type FormEvent } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { COMPARISON_MATRIX } from '../modules/billing';
import { validateEmailAddress } from '../modules/workspace';
import { BrandMark } from './BrandMark';

interface ComparisonFooterProps {
  onOpenCommandPalette: () => void;
  onJumpToShortcuts: () => void;
}

export function ComparisonFooter({
  onOpenCommandPalette,
  onJumpToShortcuts,
}: ComparisonFooterProps) {
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistError, setWaitlistError] = useState<string | null>(null);
  const [confirmedEmail, setConfirmedEmail] = useState<string | null>(null);

  const handleWaitlistSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateEmailAddress(waitlistEmail);
    if (!validation.valid) {
      setWaitlistError(validation.error);
      return;
    }
    setWaitlistError(null);
    setConfirmedEmail(validation.email);
    setWaitlistEmail('');
  };

  return (
    <>
      {/* Minimalist Comparison Table */}
      <section
        id="comparison"
        aria-labelledby="comparison-heading"
        className="border-t border-zinc-200 dark:border-zinc-800"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
          <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-[#f97316] tracking-wide">
                03. Specification Matrix
              </p>
              <h2
                id="comparison-heading"
                className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 [text-wrap:balance]"
              >
                Concrete limits across every tier.
              </h2>
            </div>
            <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
              All tiers run the same 28.4 kB static core
            </p>
          </div>

          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111115]">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-[#0d0d10] font-mono text-xs text-zinc-600 dark:text-zinc-400">
                  <th scope="col" className="py-3.5 px-5 font-medium">
                    Capability
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-medium">
                    Free
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-medium text-[#f97316]">
                    Pro
                  </th>
                  <th scope="col" className="py-3.5 px-5 font-medium">
                    Team
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {COMPARISON_MATRIX.map((row) => (
                  <tr
                    key={row.feature}
                    className="hover:bg-zinc-50/70 dark:hover:bg-[#16161b] transition-colors"
                  >
                    <th
                      scope="row"
                      className="py-3.5 px-5 font-medium text-zinc-900 dark:text-zinc-100"
                    >
                      <span>{row.feature}</span>
                      <span className="ml-2 font-mono text-[11px] font-normal text-zinc-400 dark:text-zinc-500">
                        · {row.category}
                      </span>
                    </th>
                    <td className="py-3.5 px-5 font-mono text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                      {row.free}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs font-medium text-zinc-950 dark:text-zinc-50 tabular-nums">
                      {row.pro}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-xs text-zinc-700 dark:text-zinc-300 tabular-nums">
                      {row.team}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Waitlist & Keyboard-First Minimalist Footer */}
      <footer
        id="waitlist"
        className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0d10]"
      >
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-zinc-200 dark:border-zinc-800">
            {/* Brand & Waitlist Form */}
            <div className="lg:col-span-6">
              <BrandMark />
              <p className="mt-4 max-w-md text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Structured Speed for Focused Teams. Join the release digest for new offline-engine benchmarks and workspace templates.
              </p>

              {confirmedEmail ? (
                <div
                  role="status"
                  className="mt-6 max-w-md border border-zinc-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-[#111115] p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]"
                      aria-hidden="true"
                    />
                    <div className="text-sm">
                      <p className="font-medium text-zinc-950 dark:text-zinc-50">
                        You are on the Chronos Grid waitlist.
                      </p>
                      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                        Confirmation queued for{' '}
                        <span className="font-mono text-zinc-900 dark:text-zinc-200">
                          {confirmedEmail}
                        </span>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmedEmail(null)}
                        className="mt-2.5 font-mono text-xs text-[#f97316] underline-offset-4 hover:underline cursor-pointer"
                      >
                        Register another address
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleWaitlistSubmit}
                  className="mt-6 max-w-md"
                  noValidate
                >
                  <label
                    htmlFor="waitlist-email-input"
                    className="block font-mono text-xs text-zinc-600 dark:text-zinc-400 mb-2"
                  >
                    Work email for early access
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="waitlist-email-input"
                      type="email"
                      autoComplete="email"
                      value={waitlistEmail}
                      onChange={(e) => {
                        setWaitlistEmail(e.target.value);
                        if (waitlistError) setWaitlistError(null);
                      }}
                      placeholder="name@team.dev"
                      aria-invalid={waitlistError ? 'true' : 'false'}
                      aria-describedby={waitlistError ? 'waitlist-email-error' : undefined}
                      className="min-w-0 flex-1 border border-zinc-300 dark:border-zinc-700 bg-[#fafafa] dark:bg-[#0a0a0c] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1.5 bg-[#f97316] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#ea580c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Join Waitlist</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  {waitlistError && (
                    <p
                      id="waitlist-email-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                    >
                      {waitlistError}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Keyboard-first Footer Link Columns */}
            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div>
                <h3 className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Product
                </h3>
                <ul className="mt-4 space-y-2.5 text-zinc-700 dark:text-zinc-300">
                  <li>
                    <a href="#workspace" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Workspace
                    </a>
                  </li>
                  <li>
                    <a href="#grid-system" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Grid System
                    </a>
                  </li>
                  <li>
                    <a href="#pricing" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Pricing
                    </a>
                  </li>
                  <li>
                    <a href="#comparison" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Specifications
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Keyboard
                </h3>
                <ul className="mt-4 space-y-2.5 text-zinc-700 dark:text-zinc-300">
                  <li>
                    <button
                      type="button"
                      onClick={onOpenCommandPalette}
                      className="inline-flex items-center gap-2 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
                    >
                      <span>Command Palette</span>
                      <kbd className="font-mono text-[11px] text-zinc-400">⌘K</kbd>
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onJumpToShortcuts}
                      className="inline-flex items-center gap-2 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
                    >
                      <span>Shortcut Reference</span>
                      <kbd className="font-mono text-[11px] text-zinc-400">G 4</kbd>
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  Deployment
                </h3>
                <ul className="mt-4 space-y-2.5 text-zinc-700 dark:text-zinc-300">
                  <li>
                    <a href="#grid-system" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Static Edge Build
                    </a>
                  </li>
                  <li>
                    <a href="#comparison" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Security &amp; RBAC
                    </a>
                  </li>
                  <li>
                    <a href="#waitlist" className="hover:text-zinc-950 dark:hover:text-zinc-50">
                      Release Digest
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <p>© 2026 Chronos Grid Inc. All rights reserved.</p>
            <p className="font-mono">
              Press <kbd className="border border-zinc-300 dark:border-zinc-700 px-1.5 py-0.5 text-zinc-800 dark:text-zinc-200">⌘K</kbd> anywhere to navigate
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
