export interface ReadinessCheck {
  key: string;
  label: string;
  passed: boolean;
}

export interface ProjectReadiness {
  score: number;
  maxScore: number;
  checks: ReadinessCheck[];
}

export interface ProjectSignals {
  status: string;
  isEndorsed?: boolean;
  budgetSatang?: number;
  escrow?: { id: string; status: string } | null;
  guarantor?: { id: string; status: string } | null;
  _count?: {
    members: number;
    endorsements?: number;
  };
}

export function computeProjectReadiness(project: ProjectSignals): ProjectReadiness {
  const hasBudget = (project.budgetSatang ?? 0) > 0;
  const isActive = project.status !== 'DRAFT' && project.status !== 'CANCELLED';
  const hasTeam = (project._count?.members ?? 0) >= 2;
  const hasEscrow = Boolean(project.escrow);
  const isTrusted = Boolean(project.isEndorsed || project.guarantor || (project._count?.endorsements ?? 0) > 0);

  const checks: ReadinessCheck[] = [
    { key: 'budget', label: 'ระบุงบประมาณโครงการชัดเจน', passed: hasBudget },
    { key: 'active', label: 'เปิดรับทีมหรือเริ่มดำเนินการแล้ว', passed: isActive },
    { key: 'team', label: 'มีทีมร่วมสร้างมากกว่า 1 คน', passed: hasTeam },
    { key: 'escrow', label: 'เปิดตู้เซฟพักเงินคนกลางแล้ว', passed: hasEscrow },
    { key: 'trust', label: 'มีผู้เชี่ยวชาญรับรองหรือผู้ค้ำประกัน', passed: isTrusted },
  ];

  return {
    score: checks.filter((c) => c.passed).length,
    maxScore: checks.length,
    checks,
  };
}

export interface IndustryOption {
  id: string;
  name: string;
  icon?: string | null;
  order?: number;
}

export function cleanIndustryName(name?: string | null): string {
  if (!name) return 'ทั่วไป';
  return name.replace(/^\S+\s+(?=หน้าหลัก|แจ้งปัญหา)/, '').trim() || 'ทั่วไป';
}

/**
 * Keep only the real public 12-industry categories in the horizontal icon strip,
 * excluding legacy system buckets (e.g. negative-order "หน้าหลัก" / "แจ้งปัญหา Flow").
 */
export function filterPublicIndustries(industries: IndustryOption[]): IndustryOption[] {
  return industries.filter((ind) => {
    if (typeof ind.order === 'number' && ind.order < 1) return false;
    const trimmed = ind.name.trim();
    if (trimmed.includes('หน้าหลัก') || trimmed.includes('แจ้งปัญหา Flow')) return false;
    return true;
  });
}

export interface HotMissionCandidate {
  id: string;
  rawDescription?: string;
  title?: string;
  status?: string;
  urgencyState?: string;
  bountyPrizeSatang: number;
  createdAt?: string;
  kpiDefinition?: string | null;
  deepAttributes?: string | object | null;
  occupation?: { name: string } | null;
}

export function getRealHotMissions(bounties: HotMissionCandidate[]): HotMissionCandidate[] {
  return bounties.filter((b) => {
    if (!b.id || b.id.includes('%') || b.id === 'test-id') return false;
    if (b.status !== 'OPEN') return false;
    return b.urgencyState === 'HOT_MISSION' || b.urgencyState === 'CRITICAL' || b.urgencyState === 'URGENT';
  });
}

export function parseMissionDeadline(mission: HotMissionCandidate): Date | null {
  if (mission.kpiDefinition) {
    try {
      const kpis = JSON.parse(mission.kpiDefinition);
      if (Array.isArray(kpis)) {
        for (const item of kpis) {
          if (typeof item?.deadline === 'string') {
            const parsed = new Date(item.deadline);
            if (!Number.isNaN(parsed.getTime())) return parsed;
          }
        }
      }
    } catch {
      // Ignore invalid JSON
    }
  }
  if (mission.deepAttributes) {
    try {
      const deep =
        typeof mission.deepAttributes === 'string'
          ? JSON.parse(mission.deepAttributes)
          : mission.deepAttributes;
      if (typeof deep?.deadline === 'string') {
        const parsed = new Date(deep.deadline);
        if (!Number.isNaN(parsed.getTime())) return parsed;
      }
    } catch {
      // Ignore invalid JSON
    }
  }
  return null;
}

export function cleanMissionHeadline(mission: HotMissionCandidate): string {
  const source = (mission.rawDescription || mission.title || 'ภารกิจด่วนเปิดรับทีม').trim();
  const firstLine = source.split('\n').map((s) => s.trim()).find(Boolean) || source;
  return firstLine.replace(/^ปัญหา:\s*/, '');
}

export function formatLiveDuration(diffMs: number): { days: number; hms: string } {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days,
    hms: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  };
}
