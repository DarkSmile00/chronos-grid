export type BillingCycle = 'monthly' | 'annual';
export type PlanTierId = 'free' | 'pro' | 'team';

export const ANNUAL_DISCOUNT_RATE = 0.25;

export interface PricingTier {
  id: PlanTierId;
  name: string;
  audience: string;
  monthlyPrice: number;
  highlighted: boolean;
  ctaLabel: string;
  summary: string;
  highlights: readonly string[];
}

export const PRICING_TIERS: readonly PricingTier[] = [
  {
    id: 'free',
    name: 'Free',
    audience: 'For solo builders & prototypes',
    monthlyPrice: 0,
    highlighted: false,
    ctaLabel: 'Start Free Workspace',
    summary: 'Complete keyboard-first core for individual projects with local-first sync.',
    highlights: [
      'Up to 3 active sprint boards',
      '1,000 structured tasks & subtasks',
      'Built-in Focus Timer & shortcuts',
      '30-day cycle history retention',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    audience: 'For focused product teams',
    monthlyPrice: 12,
    highlighted: true,
    ctaLabel: 'Start Pro Plan',
    summary: 'Unlimited views, sub-50ms edge sync, and full velocity analytics per seat.',
    highlights: [
      'Unlimited sprint boards & timelines',
      'Sub-50ms multi-region CRDT sync',
      'Offline-first queue & auto-merge',
      'Quarterly cycle velocity analytics',
    ],
  },
  {
    id: 'team',
    name: 'Team',
    audience: 'For multi-squad engineering orgs',
    monthlyPrice: 29,
    highlighted: false,
    ctaLabel: 'Start Team Plan',
    summary: 'Granular role permissions, SSO enforcement, and dedicated audit trails.',
    highlights: [
      'Everything in Pro across unlimited squads',
      'Role-based access & release gates',
      'SAML SSO & immutable audit export',
      '99.99% uptime SLA & priority onboarding',
    ],
  },
] as const;

export interface ComputedPlanPrice {
  perMonth: number;
  billedAnnuallyTotal: number;
  annualSavingsAmount: number;
  billingNote: string;
}

export function computePlanPrice(monthlyPrice: number, cycle: BillingCycle): ComputedPlanPrice {
  if (monthlyPrice === 0) {
    return {
      perMonth: 0,
      billedAnnuallyTotal: 0,
      annualSavingsAmount: 0,
      billingNote: 'Free forever · no card required',
    };
  }

  if (cycle === 'annual') {
    const discountedMonthly = Math.round(monthlyPrice * (1 - ANNUAL_DISCOUNT_RATE));
    const billedAnnuallyTotal = discountedMonthly * 12;
    const annualSavingsAmount = monthlyPrice * 12 - billedAnnuallyTotal;
    return {
      perMonth: discountedMonthly,
      billedAnnuallyTotal,
      annualSavingsAmount,
      billingNote: `Billed $${billedAnnuallyTotal}/yr per seat · save $${annualSavingsAmount}`,
    };
  }

  return {
    perMonth: monthlyPrice,
    billedAnnuallyTotal: monthlyPrice * 12,
    annualSavingsAmount: 0,
    billingNote: 'Billed monthly per seat · cancel anytime',
  };
}

export function getTierById(id: PlanTierId): PricingTier {
  const found = PRICING_TIERS.find((tier) => tier.id === id);
  return found ?? PRICING_TIERS[1];
}

export interface ComparisonRow {
  feature: string;
  category: string;
  free: string;
  pro: string;
  team: string;
}

export const COMPARISON_MATRIX: readonly ComparisonRow[] = [
  {
    feature: 'Active workspaces & boards',
    category: 'Structure',
    free: '3 boards',
    pro: 'Unlimited',
    team: 'Unlimited',
  },
  {
    feature: 'Task & issue capacity',
    category: 'Structure',
    free: '1,000 items',
    pro: 'Unlimited',
    team: 'Unlimited',
  },
  {
    feature: 'Real-time sync latency target',
    category: 'Engine',
    free: '< 120 ms',
    pro: '< 50 ms edge',
    team: '< 35 ms dedicated',
  },
  {
    feature: 'Offline-first write queue',
    category: 'Engine',
    free: '24 hr cache',
    pro: '30 day cache',
    team: 'Unlimited encrypted',
  },
  {
    feature: 'Timeline & Gantt dependency views',
    category: 'Views',
    free: 'Single track',
    pro: 'Multi-track',
    team: 'Cross-squad roadmap',
  },
  {
    feature: 'Cycle velocity & throughput reports',
    category: 'Analytics',
    free: 'Current sprint',
    pro: '4-quarter archive',
    team: 'Unlimited + CSV/JSON',
  },
  {
    feature: 'Role-based access permissions',
    category: 'Governance',
    free: 'Owner only',
    pro: 'Admin / Member',
    team: 'Custom RBAC + SSO',
  },
  {
    feature: 'Client bundle runtime overhead',
    category: 'Performance',
    free: '28.4 kB gzip',
    pro: '28.4 kB gzip',
    team: '28.4 kB gzip',
  },
] as const;
