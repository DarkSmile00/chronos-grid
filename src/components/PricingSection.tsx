import { Check } from 'lucide-react';
import {
  PRICING_TIERS,
  computePlanPrice,
  type BillingCycle,
  type PlanTierId,
} from '../modules/billing';

interface PricingSectionProps {
  billingCycle: BillingCycle;
  onBillingCycleChange: (cycle: BillingCycle) => void;
  onSelectPlan: (tierId: PlanTierId) => void;
}

export function PricingSection({
  billingCycle,
  onBillingCycleChange,
  onSelectPlan,
}: PricingSectionProps) {
  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20 sm:py-24">
        {/* Header + Billing Toggle */}
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="font-mono text-xs text-[#f97316] tracking-wide">
              02. Transparent Plans
            </p>
            <h2
              id="pricing-heading"
              className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 [text-wrap:balance]"
            >
              Predictable pricing per active seat.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
              Start on the full keyboard-first core for free. Upgrade when your team requires multi-region sync and role governance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-end">
            <div
              role="group"
              aria-label="Billing cadence"
              className="inline-flex border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111115] divide-x divide-zinc-200 dark:divide-zinc-800"
            >
              <button
                type="button"
                aria-pressed={billingCycle === 'monthly'}
                onClick={() => onBillingCycleChange('monthly')}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'monthly'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-pressed={billingCycle === 'annual'}
                onClick={() => onBillingCycleChange('annual')}
                className={`px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  billingCycle === 'annual'
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                }`}
              >
                Annual
              </button>
            </div>
            <span className="font-mono text-xs font-medium text-[#f97316] whitespace-nowrap">
              Save 25% on Annual
            </span>
          </div>
        </div>

        {/* 3-Column Hairline Pricing Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
          {PRICING_TIERS.map((tier) => {
            const computed = computePlanPrice(tier.monthlyPrice, billingCycle);
            return (
              <article
                key={tier.id}
                className={`relative flex flex-col justify-between p-6 sm:p-8 ${
                  tier.highlighted
                    ? 'bg-zinc-50 dark:bg-[#141419]'
                    : 'bg-white dark:bg-[#111115]'
                }`}
              >
                {tier.highlighted && (
                  <div
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#f97316]"
                    aria-hidden="true"
                  />
                )}

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                      {tier.name}
                    </h3>
                    {tier.highlighted && (
                      <span className="font-mono text-[11px] font-medium text-[#f97316]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {tier.audience}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span
                      data-testid={`price-${tier.id}`}
                      className="font-mono text-4xl sm:text-5xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 tabular-nums"
                    >
                      ${computed.perMonth}
                    </span>
                    <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                      / seat / mo
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {computed.billingNote}
                  </p>

                  <p className="mt-5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {tier.summary}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-zinc-200 dark:border-zinc-800 pt-6 text-sm text-zinc-700 dark:text-zinc-300">
                    {tier.highlights.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#f97316]"
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(tier.id)}
                    className={`w-full py-2.5 px-4 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      tier.highlighted
                        ? 'bg-[#f97316] text-white hover:bg-[#ea580c]'
                        : 'border border-zinc-300 dark:border-zinc-700 bg-transparent text-zinc-950 dark:text-zinc-50 hover:border-zinc-900 dark:hover:border-zinc-300'
                    }`}
                  >
                    {tier.ctaLabel}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
