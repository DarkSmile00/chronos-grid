import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import {
  PRICING_TIERS,
  computePlanPrice,
  getTierById,
  type BillingCycle,
  type PlanTierId,
} from '../modules/billing';
import { validateEmailAddress } from '../modules/workspace';

interface GetStartedModalProps {
  open: boolean;
  selectedPlan: PlanTierId;
  billingCycle: BillingCycle;
  onSelectPlan: (tier: PlanTierId) => void;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onClose: () => void;
}

export function GetStartedModal({
  open,
  selectedPlan,
  billingCycle,
  onSelectPlan,
  onBillingCycleChange,
  onClose,
}: GetStartedModalProps) {
  const [teamName, setTeamName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const teamInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setSubmitted(false);
    const timer = window.setTimeout(() => {
      teamInputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!open) return null;

  const activeTier = getTierById(selectedPlan);
  const computed = computePlanPrice(activeTier.monthlyPrice, billingCycle);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (teamName.trim().length < 2) {
      setError('Enter your workspace or team name (at least 2 characters).');
      return;
    }
    const emailResult = validateEmailAddress(email);
    if (!emailResult.valid) {
      setError(emailResult.error);
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="get-started-modal-title"
        className="w-full max-w-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#111115] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 px-6 py-5">
          <div>
            <p className="font-mono text-xs text-[#f97316]">Workspace Provisioning</p>
            <h2
              id="get-started-modal-title"
              className="mt-1 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
            >
              Initialize Chronos Grid
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close workspace setup dialog"
            className="inline-flex h-8 w-8 items-center justify-center border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex items-start gap-3 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0d0d10] p-4">
              <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#f97316]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                  Workspace &ldquo;{teamName.trim()}&rdquo; reserved
                </p>
                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                  Your {activeTier.name} ({billingCycle}) invitation link has been queued for{' '}
                  <span className="font-mono text-zinc-900 dark:text-zinc-100">{email.trim()}</span>.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ea580c] transition-colors cursor-pointer"
              >
                Return to Overview
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5" noValidate>
            {/* Tier Selection */}
            <div>
              <span className="block font-mono text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                Select Tier
              </span>
              <div className="grid grid-cols-3 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
                {PRICING_TIERS.map((tier) => {
                  const active = tier.id === selectedPlan;
                  const tierPrice = computePlanPrice(tier.monthlyPrice, billingCycle);
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectPlan(tier.id)}
                      className={`p-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'bg-white dark:bg-[#111115] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-[#17171d]'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{tier.name}</span>
                      <span className="mt-0.5 block font-mono text-xs opacity-80 tabular-nums">
                        ${tierPrice.perMonth}/mo
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cadence toggle */}
            <div className="flex items-center justify-between border border-zinc-200 dark:border-zinc-800 px-3.5 py-2.5 text-xs">
              <span className="text-zinc-600 dark:text-zinc-400">
                Billing cadence · <span className="font-mono text-[#f97316]">{computed.billingNote}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onBillingCycleChange(billingCycle === 'annual' ? 'monthly' : 'annual')
                }
                className="font-mono text-[11px] font-medium text-zinc-900 dark:text-zinc-100 underline underline-offset-4 cursor-pointer shrink-0 ml-3"
              >
                Switch to {billingCycle === 'annual' ? 'Monthly' : 'Annual'}
              </button>
            </div>

            {/* Inputs */}
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="modal-team-name"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Team or Workspace Name
                </label>
                <input
                  ref={teamInputRef}
                  id="modal-team-name"
                  type="text"
                  value={teamName}
                  onChange={(e) => {
                    setTeamName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Core Platform Engineering"
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-[#fafafa] dark:bg-[#0a0a0c] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                />
              </div>

              <div>
                <label
                  htmlFor="modal-work-email"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                >
                  Work Email
                </label>
                <input
                  id="modal-work-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="alex@company.dev"
                  className="w-full border border-zinc-300 dark:border-zinc-700 bg-[#fafafa] dark:bg-[#0a0a0c] px-3.5 py-2.5 text-sm text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="border border-zinc-300 dark:border-zinc-700 px-4 py-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#f97316] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#ea580c] transition-colors cursor-pointer"
              >
                Create {activeTier.name} Workspace
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
