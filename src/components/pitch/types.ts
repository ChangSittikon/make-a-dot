export type AudienceMode = 'INVESTOR' | 'DIRECTOR';

export type PitchTab = 'OVERVIEW' | 'SIMULATOR' | 'VAULT' | 'PROOF';

export type OverviewVisualMode = 'bar' | 'bento' | 'donut';

export type ValueRailId = 'hybrid' | 'transfer' | 'cash' | 'crypto' | 'coin';

export interface ValueRailMeta {
  id: ValueRailId;
  label: string;
  badge: string;
  title: string;
  rule: string;
  cap?: string;
  proofReq?: string;
}

export interface DetailSheetItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  metrics?: { label: string; value: string; accent?: boolean }[];
  bullets: string[];
  docSlug: 'pitch-deck' | 'whitepaper' | 'director-charter' | 'financial' | 'compliance';
  docLabel: string;
}

export interface ProofItem {
  id: string;
  code: string;
  name: string;
  industryTag: string;
  stage: string;
  metric: string;
  summary: string;
  detailId: string;
}

export interface SimState {
  monthlyBounties: number;
  avgBountyThb: number;
  projectContractThb: number;
  boqPct: number;
  supervisionPct: number;
  toolSubscribers: number;
  toolPriceThb: number;
  supplierCredit: boolean;
  hasGuarantor: boolean;
  valueRail: ValueRailId;
}

export interface ThreeStreamMetrics {
  // Stream 1: Daily Bounty / Micro-task economy
  bountyGmvMonthly: number;
  bountyPlatformFeeMonthly: number;
  bountyNetFeeMonthly: number;
  directorBountyShareMonthly: number;
  bountyCompanyNetMonthly: number;

  // Stream 2: Venture Project Deal Sheet (Layer 1 vs Layer 2)
  projectContract: number;
  projectBoqCost: number;
  projectSupervisionCost: number;
  projectTotalCost: number;
  projectNetProfit: number;
  projectNetProfitPct: number;
  investorCashNeeded: number;
  operatorSharePct: number;
  investorSharePct: number;
  guarantorSharePct: number;
  supplierSharePct: number;
  systemUbsSharePct: number;
  directorProjectFee: number;
  directorProjectGovFee: number;
  juryPoolFee: number;
  investorProjectProfit: number;
  ubsProjectFund: number;

  // Stream 3: Tools & Plugins (Connect Dots + Open MCP)
  toolGrossMonthly: number;
  directorToolShareMonthly: number;
  platformToolShareMonthly: number;

  // Combined Monthly / Per-Cycle Totals
  directorTotalMonthly: number;
  investorRoiPct: number;
  ubsTotalMonthly: number;
  ecosystemVolumeMonthly: number;
}
