'use client';

import React from 'react';
import { Check, KeyRound } from 'lucide-react';
import { AudienceMode, ThreeStreamMetrics } from './types';
import { fmtCompactThb } from './data';

/* ------------------------------------------------------------------ */
/* Shared geometry — the single red "Nong Dot" travels between these   */
/* anchors as the user swipes (see PitchHeroCarousel).                 */
/* ------------------------------------------------------------------ */

export const HERO_CARD_H = 192;
export const SLIDE_COUNT = 5;
export const SLIDE_TITLES = [
  'ดีลนี้แบ่งเงินยังไง',
  'ทั้งเครือเชื่อมเป็นระบบเดียว',
  'คลังพัก 2 ใน 3',
  'หลักฐานที่รันจริง',
  'เข็มทิศอนาคต',
];

export type RingFocus = 'TOTAL' | 'COST' | 'PARTNER' | 'SYSTEM';

export interface DotAnchor {
  x: number;
  y: number;
  d: number;
}

const SPLIT_CENTER = { x: 86, y: 100 };

export function getDotAnchors(cardW: number): DotAnchor[] {
  return [
    { x: SPLIT_CENTER.x, y: SPLIT_CENTER.y, d: 100 },
    { x: cardW / 2, y: 90, d: 64 },
    { x: cardW - 70, y: 98, d: 78 },
    { x: cardW - 26, y: 24, d: 14 },
    { x: cardW - 84, y: 100, d: 32 },
  ];
}

export const VAULT_KEYS = [
  { id: 'funder', short: 'ทุน', label: 'ผู้สนับสนุนทุน' },
  { id: 'solver', short: 'คนทำ', label: 'ผู้ดำเนินการ' },
  { id: 'system', short: 'ระบบ', label: 'ผู้ค้ำ / ระบบ' },
] as const;

export interface SplitRow {
  key: Exclude<RingFocus, 'TOTAL'>;
  label: string;
  pctText: string;
  dotValue: string;
  pct: number;
  amt: string;
  color: string;
  valueColor: string;
  r: number;
  detail: string;
}

export function computeSplit(metrics: ThreeStreamMetrics, audience: AudienceMode): SplitRow[] {
  const costPct = Math.round((metrics.projectTotalCost / Math.max(1, metrics.projectContract)) * 100);
  const sysPct = metrics.systemUbsSharePct;
  const partnerPct = 100 - sysPct;
  const isInvestor = audience === 'INVESTOR';
  return [
    {
      key: 'COST',
      label: 'กันต้นทุนก่อน',
      pct: costPct,
      pctText: `${costPct}%`,
      dotValue: `${costPct}%`,
      amt: fmtCompactThb(metrics.projectTotalCost),
      color: '#FF1A1A',
      valueColor: '#FF1A1A',
      r: 70,
      detail: 'node-vault',
    },
    {
      key: 'PARTNER',
      label: isInvestor ? 'พันธมิตรดีล' : 'Director 3 ท่อ',
      pct: partnerPct,
      pctText: isInvestor ? `${partnerPct}%` : '/ เดือน',
      dotValue: isInvestor ? `${partnerPct}%` : '3 ท่อ',
      amt: fmtCompactThb(
        isInvestor ? metrics.projectNetProfit * (partnerPct / 100) : metrics.directorTotalMonthly
      ),
      color: '#059669',
      valueColor: '#047857',
      r: 64,
      detail: isInvestor ? 'node-vault' : 'node-director',
    },
    {
      key: 'SYSTEM',
      label: 'ระบบ & UBS',
      pct: sysPct,
      pctText: `${sysPct}%`,
      dotValue: `${sysPct}%`,
      amt: fmtCompactThb(metrics.projectNetProfit * (sysPct / 100)),
      color: '#0284C7',
      valueColor: '#0F172A',
      r: 58,
      detail: 'node-openapp',
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

const r2 = (n: number) => Math.round(n * 100) / 100;

const DOT_GRID: React.CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(15,23,42,0.07) 1px, transparent 1px)',
  backgroundSize: '14px 14px',
};

// 36 hairline watch-dial ticks around the split gauge (computed once, SSR-stable)
const SPLIT_TICKS = Array.from({ length: 36 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 36) * 2 * Math.PI;
  const major = i % 9 === 0;
  const r1 = major ? 74.5 : 76.5;
  const r2o = 79;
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

function HeroCard({ children, grid = false }: { children: React.ReactNode; grid?: boolean }) {
  return (
    <div className="w-full shrink-0 snap-center px-4">
      <div
        className="relative overflow-hidden rounded-[22px] bg-white border border-slate-900/10 shadow-[0_16px_32px_-18px_rgba(15,23,42,0.24)]"
        style={{ height: HERO_CARD_H, ...(grid ? DOT_GRID : {}) }}
      >
        {children}
      </div>
    </div>
  );
}

function SlideHead({ idx, title, right }: { idx: number; title: string; right?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-baseline gap-1.5 min-w-0">
        <span className="text-[10px] font-extrabold tabular-nums text-brand-red">
          {String(idx).padStart(2, '0')}
        </span>
        <span className="text-[12px] font-extrabold tracking-tight text-slate-950 truncate">{title}</span>
      </div>
      {right}
    </div>
  );
}

function LiveTag({ text = 'LIVE' }: { text?: string }) {
  return (
    <span className="flex items-center gap-1 text-[8.5px] font-extrabold tracking-[0.14em] text-brand-red shrink-0">
      <span className="w-1.5 h-1.5 rounded-full bg-brand-red animate-pulse" />
      {text}
    </span>
  );
}

/** Invisible tap target sitting exactly under the floating dot (the dot itself ignores pointer events so swipes stay natural). */
function DotHit({ anchor, label, onTap }: { anchor: DotAnchor; label: string; onTap: () => void }) {
  const size = Math.max(anchor.d, 36);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onTap}
      className="absolute rounded-full z-[1] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-red/40"
      style={{ left: anchor.x - size / 2, top: anchor.y - size / 2, width: size, height: size }}
    />
  );
}

interface BaseProps {
  w: number;
  anchor: DotAnchor;
  onOpenDetail: (id: string) => void;
  onDotTap: () => void;
}

/* ------------------------------------------------------------------ */
/* 01 — Split gauge: hairline orbits around the dot                    */
/* ------------------------------------------------------------------ */

export function SlideSplit({
  w,
  anchor,
  rows,
  focus,
  onFocus,
  onOpenDetail,
  onDotTap,
}: BaseProps & { rows: SplitRow[]; focus: RingFocus; onFocus: (f: RingFocus) => void }) {
  const { x: cx, y: cy } = anchor;
  return (
    <HeroCard>
      <svg
        className="absolute inset-0 pointer-events-none"
        width={w}
        height={HERO_CARD_H}
        viewBox={`0 0 ${w} ${HERO_CARD_H}`}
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
          const on = focus === row.key;
          return (
            <g key={row.key}>
              <circle cx={cx} cy={cy} r={row.r} fill="none" stroke="#F1F5F9" strokeWidth="3" />
              <circle
                cx={cx}
                cy={cy}
                r={row.r}
                fill="none"
                stroke={row.color}
                strokeWidth={on ? 5 : 3}
                strokeLinecap="round"
                strokeDasharray={`${r2((circ * row.pct) / 100)} ${circ}`}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{ transition: 'stroke-width 320ms cubic-bezier(0.32,0.72,0,1)' }}
              />
            </g>
          );
        })}
      </svg>

      <DotHit anchor={anchor} label="แตะจุดแดงเพื่อสลับตัวเลข" onTap={onDotTap} />

      <div className="absolute top-0 bottom-0 right-0 flex flex-col py-3 pr-3" style={{ left: cx + 89 }}>
        <SlideHead idx={1} title={SLIDE_TITLES[0]} />
        <div className="mt-1 flex-1 flex flex-col justify-between">
          {rows.map((row, i) => {
            const on = focus === row.key;
            return (
              <div
                key={row.key}
                className={`flex items-center gap-2 py-1 ${i > 0 ? 'border-t border-slate-900/[0.07]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onFocus(on ? 'TOTAL' : row.key)}
                  className="flex-1 min-w-0 text-left"
                >
                  <div className="flex items-center gap-1.5 text-[9.5px] font-semibold text-slate-500">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0 transition-transform duration-300"
                      style={{ backgroundColor: row.color, transform: on ? 'scale(1.7)' : 'scale(1)' }}
                    />
                    <span className="truncate">{row.label}</span>
                  </div>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span
                      className="text-[16px] font-extrabold tabular-nums leading-none tracking-tight"
                      style={{ color: row.valueColor }}
                    >
                      {row.amt}
                    </span>
                    <span className="text-[9.5px] font-bold tabular-nums text-slate-400">{row.pctText}</span>
                  </div>
                  <span
                    className="block h-[2px] mt-1 rounded-full transition-all duration-300"
                    style={{ width: on ? '100%' : '0%', backgroundColor: row.color }}
                  />
                </button>
                <button
                  type="button"
                  aria-label={`รายละเอียด ${row.label}`}
                  onClick={() => onOpenDetail(row.detail)}
                  className="w-6 h-6 rounded-full border border-slate-900/10 text-slate-400 hover:text-brand-red hover:border-brand-red flex items-center justify-center text-xs shrink-0 transition"
                >
                  ›
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </HeroCard>
  );
}

/* ------------------------------------------------------------------ */
/* 02 — Network: the dot becomes the hub, packets flow on hairlines    */
/* ------------------------------------------------------------------ */

export function SlideNetwork({ w, anchor, onOpenDetail, onDotTap }: BaseProps) {
  const { x: cx, y: cy, d } = anchor;
  const hubR = d / 2;
  const satR = 22;
  const lx = r2(Math.max(satR + 18, cx - 126));
  const rx = r2(Math.min(w - satR - 18, cx + 126));
  const leftPath = `M ${r2(lx + satR + 3)} ${cy} L ${r2(cx - hubR - 6)} ${cy}`;
  const rightPath = `M ${r2(cx + hubR + 6)} ${cy} L ${r2(rx - satR - 3)} ${cy}`;
  const rightPathRev = `M ${r2(rx - satR - 3)} ${cy} L ${r2(cx + hubR + 6)} ${cy}`;

  const satellites = [
    { x: lx, color: '#D97706', name: 'Digitron 13', sub: 'ประตูหน้าบ้าน', detail: 'node-magnet' },
    { x: rx, color: '#0284C7', name: 'BigBoss', sub: 'โรงงาน AI & Plugin', detail: 'node-bigboss' },
  ];

  return (
    <HeroCard grid>
      <div className="absolute left-3.5 right-3.5 top-3">
        <SlideHead idx={2} title={SLIDE_TITLES[1]} right={<LiveTag />} />
      </div>

      <svg className="absolute inset-0" width={w} height={HERO_CARD_H} viewBox={`0 0 ${w} ${HERO_CARD_H}`}>
        <path d={leftPath} stroke="#0F172A" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        <path d={rightPath} stroke="#0F172A" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 3" fill="none" />

        <circle
          cx={cx}
          cy={cy}
          r={hubR + 9}
          fill="none"
          stroke="#FF1A1A"
          strokeOpacity="0.4"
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
          <g key={s.name} className="cursor-pointer" onClick={() => onOpenDetail(s.detail)}>
            <circle cx={s.x} cy={cy} r={satR} fill="#FFFFFF" stroke="#0F172A" strokeOpacity="0.2" strokeWidth="1" />
            <circle cx={s.x} cy={cy} r="4" fill={s.color} />
            <text x={s.x} y={cy + satR + 14} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0F172A">
              {s.name}
            </text>
            <text x={s.x} y={cy + satR + 25} textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748B">
              {s.sub}
            </text>
          </g>
        ))}

        <text x={cx} y={cy + hubR + 16} textAnchor="middle" fontSize="10" fontWeight="800" fill="#FF1A1A">
          Make a Dot
        </text>
        <text x={cx} y={cy + hubR + 27} textAnchor="middle" fontSize="8" fontWeight="600" fill="#64748B">
          บอร์ด • เชื่อมดอท
        </text>
      </svg>

      <DotHit anchor={anchor} label="เปิดรายละเอียด Make a Dot" onTap={onDotTap} />

      <div className="absolute left-3.5 right-3.5 bottom-3 pt-2 border-t border-slate-900/[0.07] flex items-center justify-between text-[10px]">
        <button
          type="button"
          onClick={() => onOpenDetail('node-omnibuild')}
          className="font-bold text-slate-800 hover:text-brand-red transition truncate"
        >
          ต้นแบบสาย 01 · OmniBuild 5D Pro ›
        </button>
        <button type="button" onClick={() => onOpenDetail('node-openapp')} className="font-extrabold text-brand-red shrink-0">
          Open MCP ›
        </button>
      </div>
    </HeroCard>
  );
}

/* ------------------------------------------------------------------ */
/* 03 — Vault: the dot becomes the lock; 2 of 3 keys turn it green     */
/* ------------------------------------------------------------------ */

export function SlideVault({
  w,
  anchor,
  keys,
  onToggleKey,
  onOpenDetail,
  onDotTap,
}: BaseProps & { keys: string[]; onToggleKey: (id: string) => void }) {
  const unlocked = keys.length >= 2;
  const accent = unlocked ? '#059669' : '#FF1A1A';
  const ringR = anchor.d / 2 + 13;
  const markers = [-90, 30, 150].map((deg, i) => ({
    id: VAULT_KEYS[i].id,
    x: r2(anchor.x + ringR * Math.cos((deg * Math.PI) / 180)),
    y: r2(anchor.y + ringR * Math.sin((deg * Math.PI) / 180)),
  }));

  return (
    <HeroCard>
      <svg
        className="absolute inset-0 pointer-events-none"
        width={w}
        height={HERO_CARD_H}
        viewBox={`0 0 ${w} ${HERO_CARD_H}`}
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
          fontSize="8.5"
          fontWeight="800"
          letterSpacing="1.5"
          fill={accent}
        >
          {unlocked ? 'UNLOCKED' : 'LOCKED'}
        </text>
      </svg>

      <DotHit anchor={anchor} label="ลองเบิกเงินจากคลัง" onTap={onDotTap} />

      <div className="absolute left-3.5 top-3 bottom-3" style={{ right: 148 }}>
        <SlideHead idx={3} title={SLIDE_TITLES[2]} />
        <p className="text-[10px] text-slate-500 mt-1 leading-snug">
          เงินออกจากคลังได้ต่อเมื่อกุญแจครบ 2 ใน 3 ฝ่าย — ลองกดดู
        </p>
        <div className="grid grid-cols-3 gap-1.5 mt-2.5">
          {VAULT_KEYS.map((k) => {
            const on = keys.includes(k.id);
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => onToggleKey(k.id)}
                className={`rounded-xl border px-2 py-2 text-left transition-all duration-200 ${
                  on
                    ? unlocked
                      ? 'border-emerald-600 bg-emerald-50/70'
                      : 'border-brand-red bg-red-50/60'
                    : 'border-slate-900/12 bg-white hover:border-brand-red/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <KeyRound className="w-3.5 h-3.5" style={{ color: on ? accent : '#94A3B8' }} />
                  <span
                    className="w-3.5 h-3.5 rounded-full flex items-center justify-center"
                    style={on ? { backgroundColor: accent } : { border: '1px solid #CBD5E1' }}
                  >
                    {on && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                  </span>
                </div>
                <div className="text-[11px] font-extrabold text-slate-950 mt-1.5 leading-tight">{k.short}</div>
                <div className="text-[8.5px] text-slate-500 truncate">{k.label}</div>
              </button>
            );
          })}
        </div>
        <div className="absolute left-0 right-0 bottom-0 pt-2 border-t border-slate-900/[0.07] flex items-center justify-between gap-2 text-[9.5px]">
          <span className="font-semibold text-slate-600 truncate">
            {unlocked ? 'ผ่าน — เบิกได้ทั้ง 4 ช่องทาง' : `ต้องการอีก ${2 - keys.length} กุญแจ`}
          </span>
          <button type="button" onClick={() => onOpenDetail('node-vault')} className="font-extrabold text-brand-red shrink-0">
            กติกา ›
          </button>
        </div>
      </div>
    </HeroCard>
  );
}

/* ------------------------------------------------------------------ */
/* 04 — Proof: the dot shrinks into a live beacon; numbers take over   */
/* ------------------------------------------------------------------ */

export function SlideProof({ w, anchor, onOpenDetail, onDotTap }: BaseProps) {
  return (
    <HeroCard>
      <svg
        className="absolute inset-0 pointer-events-none"
        width={w}
        height={HERO_CARD_H}
        viewBox={`0 0 ${w} ${HERO_CARD_H}`}
      >
        <circle cx={anchor.x} cy={anchor.y} r="7" fill="none" stroke="#FF1A1A" strokeWidth="1">
          <animate attributeName="r" values="7;18" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0" dur="2s" repeatCount="indefinite" />
        </circle>
      </svg>

      <DotHit anchor={anchor} label="ข้อมูลจริงในระบบ" onTap={onDotTap} />

      <div className="absolute left-3.5 top-3" style={{ right: 52 }}>
        <SlideHead idx={4} title={SLIDE_TITLES[3]} />
      </div>
      <span className="absolute top-[17px] right-[42px] text-[8.5px] font-extrabold tracking-[0.14em] text-brand-red">
        LIVE DB
      </span>

      <div className="absolute left-4 right-4 top-[44px] flex items-end gap-4">
        <button type="button" onClick={() => onOpenDetail('node-makeadot')} className="text-left">
          <div className="text-[54px] font-black leading-[0.85] tracking-[-0.04em] text-slate-950 tabular-nums">43</div>
          <div className="text-[9.5px] font-semibold text-slate-500 mt-1.5">เควสต์จริงใน Make a Dot</div>
        </button>
        <span className="w-px self-stretch bg-slate-900/10" />
        <button type="button" onClick={() => onOpenDetail('node-makeadot')} className="text-left">
          <div className="text-[34px] font-black leading-[0.9] tracking-[-0.03em] text-brand-red tabular-nums">12.51</div>
          <div className="text-[9.5px] font-semibold text-slate-500 mt-1.5">ล้านบาท มูลค่างานรวม</div>
        </button>
      </div>

      <div className="absolute left-3.5 right-3.5 bottom-3 space-y-1.5">
        <div className="text-[9.5px] font-semibold text-slate-500 truncate">
          + BigBoss 9 โมดูล • Digitron AI • Suno
        </div>
        <button
          type="button"
          onClick={() => onOpenDetail('node-omnibuild')}
          className="w-full rounded-xl border border-brand-red/40 hover:border-brand-red px-3 py-1.5 flex items-center justify-between gap-2 text-left transition"
        >
          <span className="flex items-baseline gap-2 min-w-0">
            <span className="text-[8.5px] font-extrabold tracking-[0.12em] text-brand-red shrink-0">DIRECTOR 01</span>
            <span className="text-[11px] font-extrabold text-slate-950 truncate">OmniBuild 5D Pro</span>
            <span className="text-[9px] text-slate-500 truncate">รันจริงบน SketchUp 2026</span>
          </span>
          <span className="text-brand-red text-xs font-bold">›</span>
        </button>
      </div>
    </HeroCard>
  );
}

/* ------------------------------------------------------------------ */
/* 05 — Future: the dot is the radar origin; mystery dots blink        */
/* ------------------------------------------------------------------ */

const MYSTERY_ANGLES = [200, 320, 40, 120];

export function SlideFuture({ w, anchor, onOpenDetail, onDotTap }: BaseProps) {
  const { x: cx, y: cy } = anchor;
  const mystery = MYSTERY_ANGLES.map((deg, i) => ({
    i,
    x: r2(cx + 50 * Math.cos((deg * Math.PI) / 180)),
    y: r2(cy + 50 * Math.sin((deg * Math.PI) / 180)),
  }));

  return (
    <HeroCard grid>
      <svg
        className="absolute inset-0 pointer-events-none"
        width={w}
        height={HERO_CARD_H}
        viewBox={`0 0 ${w} ${HERO_CARD_H}`}
      >
        <circle cx={cx} cy={cy} r="28" fill="none" stroke="#FECACA" strokeWidth="1" />
        <circle cx={cx} cy={cy} r="50" fill="none" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="2 3" />
        <circle cx={cx} cy={cy} r="16" fill="none" stroke="#FF1A1A" strokeWidth="1">
          <animate attributeName="r" values="16;74" dur="2.6s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0" dur="2.6s" repeatCount="indefinite" />
        </circle>
        {mystery.map((m) => (
          <g key={m.i}>
            <circle cx={m.x} cy={m.y} r="5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1" />
            <circle cx={m.x} cy={m.y} r="5" fill="#FF1A1A" opacity="0">
              <animate
                attributeName="opacity"
                values="0;0.9;0"
                dur="3.2s"
                begin={`${m.i * 0.8}s`}
                repeatCount="indefinite"
              />
            </circle>
          </g>
        ))}
      </svg>

      <DotHit anchor={anchor} label="ดูแผนสถาปัตยกรรมอนาคต" onTap={onDotTap} />

      <div className="absolute left-3.5 top-3 bottom-3 flex flex-col" style={{ right: 172 - (w > 340 ? 0 : 24) }}>
        <SlideHead idx={5} title={SLIDE_TITLES[4]} />
        <div className="mt-2.5 space-y-2.5">
          <div>
            <div className="text-[8.5px] font-extrabold tracking-[0.14em] text-slate-400">วันนี้</div>
            <div className="text-[11px] font-bold text-slate-900 leading-snug">12+1 หมวด • Vault 2/3 • Open MCP</div>
          </div>
          <div>
            <div className="text-[8.5px] font-extrabold tracking-[0.14em] text-brand-red">ถัดไป</div>
            <div className="text-[11px] font-extrabold text-brand-red leading-snug">Mystery Dots 01–04</div>
            <div className="text-[9.5px] text-slate-500 leading-snug">Synergy Engine • Oracle of Success</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenDetail('node-openapp')}
          className="mt-auto text-left text-[10.5px] font-extrabold text-brand-red"
        >
          ดูแผนสถาปัตยกรรม ›
        </button>
      </div>
    </HeroCard>
  );
}
