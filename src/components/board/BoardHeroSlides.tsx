'use client';

import React from 'react';
import Link from 'next/link';
import { Check, KeyRound } from 'lucide-react';

export const BOARD_HERO_H = 198;
export const BOARD_SLIDE_COUNT = 4;
export const BOARD_SLIDE_TITLES = [
  'ภาพรวมบอร์ดตอนนี้',
  'อาชีพที่ตลาดต้องการ',
  'เชื่อมจุดเป็นระบบเดียว',
  'คลังพัก 2 ใน 3',
];

export type SplitFocus = 'TOTAL' | 'BOUNTY' | 'TAGGED' | 'PROJECT';

export interface DotAnchor {
  x: number;
  y: number;
  d: number;
}

const SPLIT_CENTER = { x: 82, y: 102 };

export function getBoardDotAnchors(cardW: number): DotAnchor[] {
  return [
    { x: SPLIT_CENTER.x, y: SPLIT_CENTER.y, d: 92 },
    { x: cardW - 30, y: 26, d: 14 },
    { x: cardW / 2, y: 92, d: 62 },
    { x: cardW - 68, y: 98, d: 76 },
  ];
}

export interface BoardStatRow {
  key: Exclude<SplitFocus, 'TOTAL'>;
  label: string;
  valueText: string;
  dotValue: string;
  dotSub: string;
  pct: number;
  pctText: string;
  color: string;
  valueColor: string;
  r: number;
  filterAction: 'BOUNTY' | 'TAGGED' | 'PROJECT';
}

export interface TopOccupationItem {
  name: string;
  count: number;
  percentage: number;
}

export interface BoardHeroStats {
  totalBounties: number;
  openBounties: number;
  taggedCount: number;
  taggedPercentage: number;
  totalPrizeTHB: number;
  activeProjects: number;
  totalProjects: number;
  topOccupations: TopOccupationItem[];
}

export const VAULT_KEYS = [
  { id: 'funder', short: 'ทุน', label: 'ผู้สนับสนุน' },
  { id: 'solver', short: 'คนทำ', label: 'ผู้ลงมือทำ' },
  { id: 'system', short: 'ระบบ', label: 'ผู้ค้ำ/ระบบ' },
] as const;

const r2 = (n: number) => Math.round(n * 100) / 100;

export function formatCompactBaht(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)} ลบ.`;
  if (value >= 100_000) return `${Math.round(value / 1_000)} พัน`;
  return `฿${Math.round(value).toLocaleString()}`;
}

const DOT_GRID: React.CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(15,23,42,0.07) 1px, transparent 1px)',
  backgroundSize: '14px 14px',
};

const SPLIT_TICKS = Array.from({ length: 36 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 36) * 2 * Math.PI;
  const major = i % 9 === 0;
  const r1 = major ? 70.5 : 72.5;
  const r2o = 75;
  return {
    i,
    top: i === 0,
    major,
    x1: r2(SPLIT_CENTER.x + r1 * Math.cos(a)),
    y1: r2(SPLIT_CENTER.y + r1 * Math.sin(a)),
    x2: r2(SPLIT_CENTER.x + r2o * Math.cos(a)),
    y2: r2(SPLIT_CENTER.y + r2o * Math.sin(a)),
  };
});

export function buildStatRows(stats: BoardHeroStats): BoardStatRow[] {
  const openPct = stats.totalBounties > 0 ? Math.round((stats.openBounties / stats.totalBounties) * 100) : 0;
  const projPct = stats.totalProjects > 0 ? Math.round((stats.activeProjects / stats.totalProjects) * 100) : 0;
  return [
    {
      key: 'BOUNTY',
      label: 'ภารกิจเปิดรับ',
      valueText: `${stats.openBounties} งาน`,
      dotValue: String(stats.openBounties),
      dotSub: 'งานเปิดรับ',
      pct: Math.max(8, openPct),
      pctText: `${openPct}%`,
      color: '#FF1A1A',
      valueColor: '#FF1A1A',
      r: 66,
      filterAction: 'BOUNTY',
    },
    {
      key: 'TAGGED',
      label: 'ระบุอาชีพแล้ว',
      valueText: `${stats.taggedCount} งาน`,
      dotValue: `${stats.taggedPercentage}%`,
      dotSub: 'ระบุชัดเจน',
      pct: Math.max(8, stats.taggedPercentage),
      pctText: `${stats.taggedPercentage}%`,
      color: '#059669',
      valueColor: '#047857',
      r: 60,
      filterAction: 'TAGGED',
    },
    {
      key: 'PROJECT',
      label: 'โปรเจกต์เดินงาน',
      valueText: `${stats.activeProjects} โครงการ`,
      dotValue: String(stats.activeProjects),
      dotSub: 'โปรเจกต์จริง',
      pct: Math.max(10, projPct),
      pctText: `${projPct}%`,
      color: '#0284C7',
      valueColor: '#0F172A',
      r: 54,
      filterAction: 'PROJECT',
    },
  ];
}

function HeroShell({ children, grid = false }: { children: React.ReactNode; grid?: boolean }) {
  return (
    <div className="w-full shrink-0 snap-center px-0.5">
      <div
        className="relative overflow-hidden rounded-[22px] border border-slate-900/10 bg-white shadow-[0_14px_28px_-18px_rgba(15,23,42,0.22)]"
        style={{ height: BOARD_HERO_H, ...(grid ? DOT_GRID : {}) }}
      >
        {children}
      </div>
    </div>
  );
}

function SlideHeader({ idx, title, right }: { idx: number; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-baseline gap-1.5">
        <span className="text-[10px] font-extrabold tabular-nums text-[#FF1A1A]">
          {String(idx).padStart(2, '0')}
        </span>
        <span className="truncate text-xs font-extrabold tracking-tight text-slate-950">
          {title}
        </span>
      </div>
      {right}
    </div>
  );
}

function LiveBeacon({ label = 'LIVE' }: { label?: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-[10px] font-extrabold tracking-[0.12em] text-[#FF1A1A]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF1A1A] animate-pulse" />
      {label}
    </span>
  );
}

function DotHitTarget({ anchor, label, onTap }: { anchor: DotAnchor; label: string; onTap: () => void }) {
  const size = Math.max(anchor.d, 36);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onTap}
      className="absolute z-[1] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1A1A]/40 cursor-pointer"
      style={{ left: anchor.x - size / 2, top: anchor.y - size / 2, width: size, height: size }}
    />
  );
}

interface BaseSlideProps {
  w: number;
  anchor: DotAnchor;
  onDotTap: () => void;
}

/* ---------------- Slide 01: Concentric Watch-Dial Stats Gauge ---------------- */
export function SlideBoardStats({
  w,
  anchor,
  rows,
  focus,
  onFocus,
  onRowJump,
  onDotTap,
}: BaseSlideProps & {
  rows: BoardStatRow[];
  focus: SplitFocus;
  onFocus: (f: SplitFocus) => void;
  onRowJump: (action: 'BOUNTY' | 'TAGGED' | 'PROJECT') => void;
}) {
  const { x: cx, y: cy } = anchor;
  return (
    <HeroShell>
      <svg
        className="pointer-events-none absolute inset-0"
        width={w}
        height={BOARD_HERO_H}
        viewBox={`0 0 ${w} ${BOARD_HERO_H}`}
      >
        {SPLIT_TICKS.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.top ? '#FF1A1A' : t.major ? '#94A3B8' : '#E2E8F0'}
            strokeWidth={t.top ? 1.6 : 1}
            strokeLinecap="round"
          />
        ))}
        {rows.map((row) => {
          const circ = r2(2 * Math.PI * row.r);
          const active = focus === row.key;
          return (
            <g key={row.key}>
              <circle cx={cx} cy={cy} r={row.r} fill="none" stroke="#F1F5F9" strokeWidth="3" />
              <circle
                cx={cx}
                cy={cy}
                r={row.r}
                fill="none"
                stroke={row.color}
                strokeWidth={active ? 5 : 3}
                strokeLinecap="round"
                strokeDasharray={`${r2((circ * row.pct) / 100)} ${circ}`}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ transition: 'stroke-width 320ms cubic-bezier(0.32,0.72,0,1)' }}
              />
            </g>
          );
        })}
      </svg>

      <DotHitTarget anchor={anchor} label="แตะจุดแดงเพื่อสลับตัวเลขสถิติ" onTap={onDotTap} />

      <div className="absolute top-0 right-0 bottom-0 flex flex-col py-3 pr-3" style={{ left: cx + 84 }}>
        <SlideHeader idx={1} title={BOARD_SLIDE_TITLES[0]} />
        <div className="mt-1 flex flex-1 flex-col justify-between">
          {rows.map((row, i) => {
            const active = focus === row.key;
            return (
              <div
                key={row.key}
                className={`flex items-center gap-1.5 py-1 ${i > 0 ? 'border-t border-slate-900/[0.07]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onFocus(active ? 'TOTAL' : row.key)}
                  className="min-w-0 flex-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300"
                      style={{ backgroundColor: row.color, transform: active ? 'scale(1.6)' : 'scale(1)' }}
                    />
                    <span className="truncate">{row.label}</span>
                  </div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span
                      className="text-[15px] font-black leading-none tracking-tight tabular-nums"
                      style={{ color: row.valueColor }}
                    >
                      {row.valueText}
                    </span>
                    <span className="text-[10px] font-bold tabular-nums text-slate-400">
                      {row.pctText}
                    </span>
                  </div>
                  <span
                    className="mt-1 block h-[2px] rounded-full transition-all duration-300"
                    style={{ width: active ? '100%' : '0%', backgroundColor: row.color }}
                  />
                </button>
                <button
                  type="button"
                  aria-label={`กรองดู${row.label}`}
                  onClick={() => onRowJump(row.filterAction)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-900/10 text-sm text-slate-400 transition hover:border-[#FF1A1A] hover:text-[#FF1A1A] cursor-pointer"
                >
                  ›
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </HeroShell>
  );
}

/* ---------------- Slide 02: Top Demanded Occupations ---------------- */
export function SlideTopOccupations({
  stats,
  anchor,
  onSelectOccupation,
  onOpenFullStats,
  onDotTap,
}: BaseSlideProps & {
  stats: BoardHeroStats;
  onSelectOccupation: (name: string) => void;
  onOpenFullStats: () => void;
}) {
  const top4 = stats.topOccupations.slice(0, 4);
  const maxCount = top4[0]?.count || 1;

  return (
    <HeroShell>
      <DotHitTarget anchor={anchor} label="เปิดสถิติทั้งหมด" onTap={onDotTap} />
      <div className="flex h-full flex-col justify-between p-3.5">
        <div className="pr-8">
          <SlideHeader idx={2} title={BOARD_SLIDE_TITLES[1]} />
        </div>

        <div className="mt-1 flex-1 space-y-2 py-1">
          {top4.length > 0 ? (
            top4.map((occ, idx) => {
              const barPct = Math.max(12, Math.round((occ.count / maxCount) * 100));
              return (
                <button
                  key={occ.name}
                  type="button"
                  onClick={() => onSelectOccupation(occ.name)}
                  className="group block w-full text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-bold text-slate-900 group-hover:text-[#FF1A1A] transition-colors">
                      <span className="mr-1.5 text-[10px] font-extrabold tabular-nums text-slate-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {occ.name}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold tabular-nums text-[#FF1A1A]">
                      {occ.count} งาน <span className="text-slate-400">({occ.percentage}%)</span>
                    </span>
                  </div>
                  <div className="mt-1 h-[3px] w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#FF1A1A] transition-all duration-300"
                      style={{ width: `${barPct}%`, opacity: idx === 0 ? 1 : 0.72 }}
                    />
                  </div>
                </button>
              );
            })
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-slate-400">
              กำลังโหลดอันดับอาชีพยอดนิยม...
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-900/[0.07] pt-2 text-[10.5px]">
          <span className="text-slate-500">แตะชื่ออาชีพเพื่อกรองงานทันที</span>
          <button
            type="button"
            onClick={onOpenFullStats}
            className="font-extrabold text-[#FF1A1A] hover:underline cursor-pointer"
          >
            ดูสถิติทั้งหมด ›
          </button>
        </div>
      </div>
    </HeroShell>
  );
}

/* ---------------- Slide 03: Live Connected Nodes Network ---------------- */
export function SlideBoardNetwork({
  w,
  anchor,
  stats,
  onSelectFeed,
  onDotTap,
}: BaseSlideProps & {
  stats: BoardHeroStats;
  onSelectFeed: (kind: 'BOUNTY' | 'PROJECT') => void;
}) {
  const { x: cx, y: cy, d } = anchor;
  const hubR = d / 2;
  const satR = 23;
  const lx = r2(Math.max(satR + 22, cx - 120));
  const rx = r2(Math.min(w - satR - 22, cx + 120));
  const leftPath = `M ${r2(lx + satR + 3)} ${cy} L ${r2(cx - hubR - 6)} ${cy}`;
  const rightPath = `M ${r2(cx + hubR + 6)} ${cy} L ${r2(rx - satR - 3)} ${cy}`;
  const rightPathRev = `M ${r2(rx - satR - 3)} ${cy} L ${r2(cx + hubR + 6)} ${cy}`;

  const satellites = [
    {
      x: lx,
      color: '#D97706',
      name: 'ภารกิจปัญหา',
      sub: `${stats.openBounties} งานเปิดรับ`,
      action: () => onSelectFeed('BOUNTY'),
    },
    {
      x: rx,
      color: '#0284C7',
      name: 'โปรเจกต์ร่วมทุน',
      sub: `${stats.activeProjects} โครงการ`,
      action: () => onSelectFeed('PROJECT'),
    },
  ];

  return (
    <HeroShell grid>
      <div className="absolute top-3 right-3.5 left-3.5">
        <SlideHeader idx={3} title={BOARD_SLIDE_TITLES[2]} right={<LiveBeacon />} />
      </div>

      <svg className="absolute inset-0" width={w} height={BOARD_HERO_H} viewBox={`0 0 ${w} ${BOARD_HERO_H}`}>
        <path d={leftPath} stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        <path d={rightPath} stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 3" fill="none" />

        <circle
          cx={cx}
          cy={cy}
          r={hubR + 9}
          fill="none"
          stroke="#FF1A1A"
          strokeOpacity="0.38"
          strokeWidth="1"
          strokeDasharray="1.5 4"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${cx} ${cy}`}
            to={`360 ${cx} ${cy}`}
            dur="18s"
            repeatCount="indefinite"
          />
        </circle>

        <circle r="2.6" fill="#FF1A1A">
          <animateMotion dur="1.8s" repeatCount="indefinite" path={leftPath} />
        </circle>
        <circle r="2.6" fill="#FF1A1A">
          <animateMotion dur="1.8s" repeatCount="indefinite" path={rightPath} />
        </circle>
        <circle r="2.2" fill="#0284C7">
          <animateMotion dur="2.4s" repeatCount="indefinite" path={rightPathRev} />
        </circle>

        {satellites.map((s) => (
          <g key={s.name} className="cursor-pointer" onClick={s.action}>
            <circle cx={s.x} cy={cy} r={satR} fill="#FFFFFF" stroke="#0F172A" strokeOpacity="0.22" strokeWidth="1" />
            <circle cx={s.x} cy={cy} r="4.5" fill={s.color} />
            <text x={s.x} y={cy + satR + 15} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0F172A">
              {s.name}
            </text>
            <text x={s.x} y={cy + satR + 27} textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748B">
              {s.sub}
            </text>
          </g>
        ))}

        <text x={cx} y={cy + hubR + 17} textAnchor="middle" fontSize="10" fontWeight="800" fill="#FF1A1A">
          Make a Dot
        </text>
        <text x={cx} y={cy + hubR + 28} textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748B">
          บอร์ดกลาง • 12 สายงาน
        </text>
      </svg>

      <DotHitTarget anchor={anchor} label="แตะเพื่อไปหน้าเชื่อมดอท" onTap={onDotTap} />

      <div className="absolute right-3.5 bottom-3 left-3.5 flex items-center justify-between border-t border-slate-900/[0.07] pt-2 text-[10.5px]">
        <Link href="/ecosystem" className="font-bold text-slate-800 hover:text-[#FF1A1A] transition">
          เปิดหน้าเชื่อมดอท ›
        </Link>
        <Link href="/project/new" className="font-extrabold text-[#FF1A1A] hover:underline">
          สร้างโปรเจกต์ ›
        </Link>
      </div>
    </HeroShell>
  );
}

/* ---------------- Slide 04: Interactive 2-of-3 Escrow Vault ---------------- */
export function SlideBoardVault({
  w,
  anchor,
  keys,
  onToggleKey,
  onDotTap,
}: BaseSlideProps & {
  keys: string[];
  onToggleKey: (id: string) => void;
}) {
  const unlocked = keys.length >= 2;
  const accent = unlocked ? '#059669' : '#FF1A1A';
  const ringR = anchor.d / 2 + 12;
  const markers = [-90, 30, 150].map((deg, i) => ({
    id: VAULT_KEYS[i].id,
    x: r2(anchor.x + ringR * Math.cos((deg * Math.PI) / 180)),
    y: r2(anchor.y + ringR * Math.sin((deg * Math.PI) / 180)),
  }));

  return (
    <HeroShell>
      <svg
        className="pointer-events-none absolute inset-0"
        width={w}
        height={BOARD_HERO_H}
        viewBox={`0 0 ${w} ${BOARD_HERO_H}`}
      >
        <circle cx={anchor.x} cy={anchor.y} r={ringR} fill="none" stroke="#0F172A" strokeOpacity="0.12" strokeWidth="1" />
        <circle
          cx={anchor.x}
          cy={anchor.y}
          r={ringR + 7}
          fill="none"
          stroke="#0F172A"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="1 5"
        />
        {markers.map((m) => {
          const on = keys.includes(m.id);
          return (
            <circle
              key={m.id}
              cx={m.x}
              cy={m.y}
              r={on ? 5 : 4}
              fill={on ? accent : '#FFFFFF'}
              stroke={on ? accent : '#CBD5E1'}
              strokeWidth="1.5"
              style={{ transition: 'all 260ms cubic-bezier(0.32,0.72,0,1)' }}
            />
          );
        })}
        <text
          x={anchor.x}
          y={anchor.y + ringR + 20}
          textAnchor="middle"
          fontSize="10"
          fontWeight="800"
          letterSpacing="1.2"
          fill={accent}
        >
          {unlocked ? 'UNLOCKED' : 'LOCKED'}
        </text>
      </svg>

      <DotHitTarget anchor={anchor} label="ลองปลดล็อกคลังพัก" onTap={onDotTap} />

      <div className="absolute top-3 bottom-3 left-3.5" style={{ right: 142 }}>
        <SlideHeader idx={4} title={BOARD_SLIDE_TITLES[3]} />
        <p className="mt-1 text-[10.5px] leading-snug text-slate-500">
          เงินออกจากคลังได้เมื่อครบ 2 ใน 3 ฝ่าย ลองกดเปิดกุญแจ
        </p>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {VAULT_KEYS.map((k) => {
            const on = keys.includes(k.id);
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => onToggleKey(k.id)}
                className={`min-h-[56px] rounded-xl border px-1.5 py-2 text-left transition-all duration-200 cursor-pointer ${
                  on
                    ? unlocked
                      ? 'border-emerald-600 bg-emerald-50/70'
                      : 'border-[#FF1A1A] bg-red-50/60'
                    : 'border-slate-900/12 bg-white hover:border-[#FF1A1A]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <KeyRound className="h-3.5 w-3.5" style={{ color: on ? accent : '#94A3B8' }} />
                  <span
                    className="flex h-3.5 w-3.5 items-center justify-center rounded-full"
                    style={on ? { backgroundColor: accent } : { border: '1px solid #CBD5E1' }}
                  >
                    {on && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                  </span>
                </div>
                <div className="mt-1.5 text-[11px] font-extrabold leading-tight text-slate-950">
                  {k.short}
                </div>
              </button>
            );
          })}
        </div>

        <div className="absolute right-0 bottom-0 left-0 flex items-center justify-between gap-2 border-t border-slate-900/[0.07] pt-2 text-[10px]">
          <span className="truncate font-semibold text-slate-600">
            {unlocked ? 'โอน • เงินสด • USDT • Dot Coin' : `ขาดอีก ${2 - keys.length} กุญแจ`}
          </span>
          <Link href="/wallet" className="shrink-0 font-extrabold text-[#FF1A1A] hover:underline">
            กระเป๋า ›
          </Link>
        </div>
      </div>
    </HeroShell>
  );
}
