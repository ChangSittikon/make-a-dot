'use client';

import React from 'react';
import Link from 'next/link';
import { Compass, Layers, LockOpen, Send } from 'lucide-react';
import { EcosystemTool } from '@/lib/ecosystem-tools/types';

export const ECO_HERO_H = 180;
export const ECO_SLIDE_COUNT = 3;
export const ECO_SLIDE_TITLES = [
  'ภาพรวมโซนนี้',
  'แผนผังเชื่อมจุด',
  'เส้นทางเปลี่ยนเป็นงานจริง',
];

export type DialFocus = 'TOTAL' | 'R1' | 'R2' | 'R3';
export type JourneyStep = 'BOARD' | 'CAPITAL' | 'WALLET';

export interface EcoDotAnchor {
  x: number;
  y: number;
  d: number;
}

export function getEcoDotAnchors(cardW: number): EcoDotAnchor[] {
  const isWide = cardW >= 460;
  return [
    { x: isWide ? 90 : 62, y: 92, d: isWide ? 74 : 64 },
    { x: cardW / 2, y: 84, d: isWide ? 54 : 46 },
    { x: cardW - (isWide ? 76 : 56), y: 88, d: isWide ? 64 : 58 },
  ];
}

export interface EcoDialRow {
  key: Exclude<DialFocus, 'TOTAL'>;
  label: string;
  valueText: string;
  dotValue: string;
  dotSub: string;
  pct: number;
  color: string;
  r: number;
}

export interface EcoSatelliteNode {
  label: string;
  sub: string;
  color: string;
  action: 'SECONDARY_ZONE' | 'CAPITAL' | 'WALLET' | 'BOARD' | 'OPEN_FIRST_TOOL';
}

export interface EcoZoneMeta {
  zoneKey: string;
  badgeText: string;
  title: string;
  posterCount: string;
  posterUnit: string;
  dotTotalSub: string;
  rows: EcoDialRow[];
  satellites: [EcoSatelliteNode, EcoSatelliteNode];
  centerLabel: string;
  centerSub: string;
}

export const JOURNEY_STEPS: Array<{
  id: JourneyStep;
  short: string;
  label: string;
  desc: string;
  color: string;
  href: string;
  cta: string;
  dotText: string;
  dotSub: string;
}> = [
  {
    id: 'BOARD',
    short: 'ตั้งโจทย์',
    label: 'ส่งผลไปบอร์ดกลาง',
    desc: 'เปลี่ยนปัญหาจากเครื่องมือเป็นภารกิจหาคนช่วยทันที',
    color: '#FF1A1A',
    href: '/board',
    cta: 'ไปบอร์ด',
    dotText: '01',
    dotSub: 'ตั้งโจทย์',
  },
  {
    id: 'CAPITAL',
    short: 'แบ่งทุน',
    label: 'แปลงแรงเป็นหุ้น',
    desc: 'เชื่อมเงินสด แรงงาน อุปกรณ์ และทำเลเป็นสัดส่วนโปร่งใส',
    color: '#0284C7',
    href: '/ecosystem?tab=CAPITAL',
    cta: 'ไปทำทุน',
    dotText: '02',
    dotSub: 'แบ่งทุน',
  },
  {
    id: 'WALLET',
    short: 'ล็อกงวด',
    label: 'คลังพัก 2 ใน 3',
    desc: 'โอน • เงินสด • USDT • Dot Coin ปลดเงินเมื่อครบ 2 ฝ่าย',
    color: '#059669',
    href: '/wallet',
    cta: 'กระเป๋า',
    dotText: '03',
    dotSub: 'ล็อกงวด',
  },
];

const r2 = (n: number) => Math.round(n * 100) / 100;

const DOT_GRID: React.CSSProperties = {
  backgroundImage: 'radial-gradient(rgba(15,23,42,0.075) 1px, transparent 1px)',
  backgroundSize: '14px 14px',
};

export function buildEcoZoneMeta(
  activeSidebarTab: string,
  tools: EcosystemTool[],
  categoryTitle: string,
  isWide: boolean
): EcoZoneMeta {
  const baseR = isWide ? 52 : 41;
  const stepR = 5;
  const total = Math.max(1, tools.length);
  const toBoard = tools.filter((t) => t.flowTarget === 'BOARD').length;
  const toWallet = tools.filter((t) => t.flowTarget === 'WALLET').length;
  const toCapital = tools.filter((t) => t.flowTarget === 'CAPITAL').length;
  const plugins = tools.filter((t) => t.isPlugin).length;

  if (activeSidebarTab === 'highlight') {
    return {
      zoneKey: activeSidebarTab,
      badgeText: 'ใช้ได้เลย',
      title: 'ชาวบ้าน1',
      posterCount: String(tools.length),
      posterUnit: 'ตัว',
      dotTotalSub: 'พร้อมใช้',
      rows: [
        {
          key: 'R1',
          label: 'พร้อมใช้งาน',
          valueText: `${tools.length} ตัว`,
          dotValue: String(tools.length),
          dotSub: 'พร้อมใช้',
          pct: 100,
          color: '#FF1A1A',
          r: baseR + stepR * 2,
        },
        {
          key: 'R2',
          label: 'ส่งต่อบอร์ด',
          valueText: `${toBoard} ตัว`,
          dotValue: String(toBoard),
          dotSub: 'ไปบอร์ด',
          pct: Math.round((toBoard / total) * 100),
          color: '#0284C7',
          r: baseR + stepR,
        },
        {
          key: 'R3',
          label: 'คุมเงินกันโกง',
          valueText: `${toWallet} ตัว`,
          dotValue: String(toWallet),
          dotSub: 'กันโกง',
          pct: Math.max(22, Math.round((toWallet / total) * 100)),
          color: '#059669',
          r: baseR,
        },
      ],
      satellites: [
        {
          label: 'บอร์ดหาคน',
          sub: `${toBoard} ทางลัด`,
          color: '#D97706',
          action: 'BOARD',
        },
        {
          label: 'ชาวบ้าน2',
          sub: 'เงิน-สัญญา',
          color: '#059669',
          action: 'SECONDARY_ZONE',
        },
      ],
      centerLabel: 'ชาวบ้าน1',
      centerSub: 'แตะจบในจอ',
    };
  }

  if (activeSidebarTab === 'universal') {
    return {
      zoneKey: activeSidebarTab,
      badgeText: 'ชุดหลัก',
      title: 'ชาวบ้าน2',
      posterCount: String(tools.length),
      posterUnit: 'ตัว',
      dotTotalSub: 'ชุดหลัก',
      rows: [
        {
          key: 'R1',
          label: 'คุมเงิน-สัญญา',
          valueText: `${tools.length} ตัว`,
          dotValue: String(tools.length),
          dotSub: 'เครื่องมือ',
          pct: 92,
          color: '#FF1A1A',
          r: baseR + stepR * 2,
        },
        {
          key: 'R2',
          label: 'ประตูโปรเจกต์',
          valueText: '5 เมนู',
          dotValue: '5',
          dotSub: 'โมดูล',
          pct: 72,
          color: '#0284C7',
          r: baseR + stepR,
        },
        {
          key: 'R3',
          label: 'เพิ่มเติม',
          valueText: '4 รายการ',
          dotValue: '4',
          dotSub: 'พับไว้',
          pct: 48,
          color: '#D97706',
          r: baseR,
        },
      ],
      satellites: [
        {
          label: 'ทำทุน',
          sub: 'แบ่งหุ้น/แรง',
          color: '#0284C7',
          action: 'CAPITAL',
        },
        {
          label: 'กระเป๋าเงิน',
          sub: 'กุญแจ 2/3',
          color: '#059669',
          action: 'WALLET',
        },
      ],
      centerLabel: 'ชาวบ้าน2',
      centerSub: 'คุมเงิน-สัญญา',
    };
  }

  if (activeSidebarTab === 'construction') {
    return {
      zoneKey: activeSidebarTab,
      badgeText: 'ต้นแบบ',
      title: '01 ก่อสร้าง',
      posterCount: String(tools.length),
      posterUnit: 'ตัว',
      dotTotalSub: 'สายลึก',
      rows: [
        {
          key: 'R1',
          label: 'ปลั๊กอินหลัก',
          valueText: `${plugins} ตัว`,
          dotValue: '70%',
          dotSub: 'ส่วนแบ่ง',
          pct: 70,
          color: '#059669',
          r: baseR + stepR * 2,
        },
        {
          key: 'R2',
          label: 'เชื่อมงวดเงิน',
          valueText: `${toWallet} ตัว`,
          dotValue: String(toWallet),
          dotSub: 'ล็อกงวด',
          pct: Math.round((toWallet / total) * 100),
          color: '#FF1A1A',
          r: baseR + stepR,
        },
        {
          key: 'R3',
          label: 'บอร์ด/ทำทุน',
          valueText: `${toBoard + toCapital} ตัว`,
          dotValue: String(toBoard + toCapital),
          dotSub: 'ต่อยอด',
          pct: Math.round(((toBoard + toCapital) / total) * 100),
          color: '#0284C7',
          r: baseR,
        },
      ],
      satellites: [
        {
          label: 'OmniBuild',
          sub: 'BOQ 2 ชั้น',
          color: '#059669',
          action: 'OPEN_FIRST_TOOL',
        },
        {
          label: 'คลังพัก 2/3',
          sub: '4 ช่องทาง',
          color: '#0284C7',
          action: 'WALLET',
        },
      ],
      centerLabel: 'สาย 01',
      centerSub: 'ก่อสร้างครบวง',
    };
  }

  const shortTitle = categoryTitle.replace(/\s*•\s*ตัวอย่าง$/, '');
  return {
    zoneKey: activeSidebarTab,
    badgeText: 'เปิดรับ',
    title: shortTitle,
    posterCount: String(tools.length),
    posterUnit: 'ตัว',
    dotTotalSub: 'ตัวอย่าง',
    rows: [
      {
        key: 'R1',
        label: 'เครื่องมือตัวอย่าง',
        valueText: `${tools.length} ตัว`,
        dotValue: String(tools.length),
        dotSub: 'ต้นแบบ',
        pct: 40,
        color: '#D97706',
        r: baseR + stepR * 2,
      },
      {
        key: 'R2',
        label: 'ส่วนแบ่งผู้เชี่ยวชาญ',
        valueText: '70%',
        dotValue: '70%',
        dotSub: 'IP 100%',
        pct: 70,
        color: '#059669',
        r: baseR + stepR,
      },
      {
        key: 'R3',
        label: 'สล็อตปลั๊กอิน',
        valueText: 'เปิดรับ',
        dotValue: 'OPEN',
        dotSub: 'พร้อมเสียบ',
        pct: 55,
        color: '#0284C7',
        r: baseR,
      },
    ],
    satellites: [
      {
        label: 'ตัวอย่าง',
        sub: 'กดลองใช้งาน',
        color: '#D97706',
        action: 'OPEN_FIRST_TOOL',
      },
      {
        label: 'ทำทุน',
        sub: 'ตั้งทีมร่วม',
        color: '#0284C7',
        action: 'CAPITAL',
      },
    ],
    centerLabel: 'สายเฉพาะทาง',
    centerSub: 'เปิดรับตัวจริง',
  };
}

function SlideShell({ children, grid = false }: { children: React.ReactNode; grid?: boolean }) {
  return (
    <div className="w-full shrink-0 snap-center px-0.5">
      <div
        className="relative overflow-hidden rounded-[22px] border border-slate-900/10 bg-white shadow-[0_14px_28px_-18px_rgba(15,23,42,0.22)]"
        style={{ height: ECO_HERO_H, ...(grid ? DOT_GRID : {}) }}
      >
        {children}
      </div>
    </div>
  );
}

function SlideTitle({ idx, title, badge }: { idx: number; title: string; badge?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-baseline gap-1.5">
        <span className="text-[10px] font-extrabold tabular-nums text-[#FF1A1A]">
          {String(idx).padStart(2, '0')}
        </span>
        <span className="truncate text-[11.5px] font-extrabold tracking-tight text-slate-950">
          {title}
        </span>
      </div>
      {badge}
    </div>
  );
}

function LiveDotTag({ label = 'LIVE' }: { label?: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1 text-[10px] font-extrabold tracking-[0.12em] text-[#FF1A1A]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF1A1A] animate-pulse motion-reduce:animate-none" />
      {label}
    </span>
  );
}

function DotTapTarget({ anchor, label, onTap }: { anchor: EcoDotAnchor; label: string; onTap: () => void }) {
  const size = Math.max(anchor.d, 40);
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onTap}
      className="absolute z-[1] rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF1A1A]/40"
      style={{ left: anchor.x - size / 2, top: anchor.y - size / 2, width: size, height: size }}
    />
  );
}

interface BaseProps {
  w: number;
  anchor: EcoDotAnchor;
  meta: EcoZoneMeta;
  onDotTap: () => void;
}

/* ---------------- Slide 01: Watch-Dial Zone Instrument ---------------- */
export function SlideEcoDial({
  w,
  anchor,
  meta,
  focus,
  onFocus,
  onDotTap,
}: BaseProps & {
  focus: DialFocus;
  onFocus: (next: DialFocus) => void;
}) {
  const { x: cx, y: cy } = anchor;
  const tickInner = meta.rows[0].r + 4;
  const tickOuter = tickInner + 4;
  const ticks = Array.from({ length: 32 }, (_, i) => {
    const a = -Math.PI / 2 + (i / 32) * Math.PI * 2;
    const major = i % 8 === 0;
    return {
      i,
      top: i === 0,
      major,
      x1: r2(cx + (major ? tickInner - 1.5 : tickInner) * Math.cos(a)),
      y1: r2(cy + (major ? tickInner - 1.5 : tickInner) * Math.sin(a)),
      x2: r2(cx + tickOuter * Math.cos(a)),
      y2: r2(cy + tickOuter * Math.sin(a)),
    };
  });

  const rightOffset = cx + tickOuter + 11;

  return (
    <SlideShell>
      <svg className="pointer-events-none absolute inset-0" width={w} height={ECO_HERO_H} viewBox={`0 0 ${w} ${ECO_HERO_H}`}>
        {ticks.map((t) => (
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
        {meta.rows.map((row) => {
          const circ = r2(2 * Math.PI * row.r);
          const active = focus === row.key;
          return (
            <g key={row.key}>
              <circle cx={cx} cy={cy} r={row.r} fill="none" stroke="#F1F5F9" strokeWidth="2.5" />
              <circle
                cx={cx}
                cy={cy}
                r={row.r}
                fill="none"
                stroke={row.color}
                strokeWidth={active ? 4.5 : 2.5}
                strokeLinecap="round"
                strokeDasharray={`${r2((circ * row.pct) / 100)} ${circ}`}
                transform={`rotate(-90 ${cx} ${cy})`}
                style={{
                  transition: 'stroke-dasharray 520ms cubic-bezier(0.32,0.72,0,1), stroke-width 280ms cubic-bezier(0.32,0.72,0,1)',
                }}
              />
            </g>
          );
        })}
      </svg>

      <DotTapTarget anchor={anchor} label="แตะจุดแดงเพื่อสลับตัวเลขโซนนี้" onTap={onDotTap} />

      <div
        className="absolute top-0 right-0 bottom-0 flex flex-col py-3 pr-3"
        style={{ left: rightOffset }}
      >
        <SlideTitle
          idx={1}
          title={ECO_SLIDE_TITLES[0]}
          badge={
            <span className="shrink-0 text-[10px] font-bold text-slate-500">
              {meta.badgeText}
            </span>
          }
        />

        <div className="mt-2 flex flex-1 flex-col justify-between">
          {meta.rows.map((row, i) => {
            const active = focus === row.key;
            return (
              <button
                key={row.key}
                type="button"
                onClick={() => onFocus(active ? 'TOTAL' : row.key)}
                className={`w-full text-left py-1 cursor-pointer ${i > 0 ? 'border-t border-slate-900/[0.07]' : ''}`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span className="flex min-w-0 items-center gap-1.5 text-[10.5px] font-semibold text-slate-500">
                    <span
                      className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-300"
                      style={{
                        backgroundColor: row.color,
                        transform: active ? 'scale(1.65)' : 'scale(1)',
                      }}
                    />
                    <span className="truncate">{row.label}</span>
                  </span>
                  <span className="shrink-0 text-[12.5px] font-black tabular-nums leading-none text-[#0F172A]">
                    {row.valueText}
                  </span>
                </div>
                <span
                  className="mt-1 block h-[2px] rounded-full transition-all duration-300"
                  style={{ width: active ? '100%' : '0%', backgroundColor: row.color }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </SlideShell>
  );
}

/* ---------------- Slide 02: Blueprint Constellation ---------------- */
export function SlideEcoConstellation({
  w,
  anchor,
  meta,
  onSatelliteAction,
  onDotTap,
}: BaseProps & {
  onSatelliteAction: (action: EcoSatelliteNode['action']) => void;
}) {
  const { x: cx, y: cy, d } = anchor;
  const hubR = d / 2;
  const satR = w >= 460 ? 22 : 18;
  const spread = Math.min(180, Math.max(96, w * 0.34));
  const lx = r2(Math.max(satR + 18, cx - spread));
  const rx = r2(Math.min(w - satR - 18, cx + spread));
  const leftPath = `M ${r2(lx + satR + 3)} ${cy} L ${r2(cx - hubR - 6)} ${cy}`;
  const rightPath = `M ${r2(cx + hubR + 6)} ${cy} L ${r2(rx - satR - 3)} ${cy}`;
  const rightRev = `M ${r2(rx - satR - 3)} ${cy} L ${r2(cx + hubR + 6)} ${cy}`;

  const [leftSat, rightSat] = meta.satellites;
  const nodes = [
    { ...leftSat, x: lx },
    { ...rightSat, x: rx },
  ];

  return (
    <SlideShell grid>
      <div className="absolute top-3 right-3.5 left-3.5">
        <SlideTitle idx={2} title={ECO_SLIDE_TITLES[1]} badge={<LiveDotTag />} />
      </div>

      <svg className="absolute inset-0" width={w} height={ECO_HERO_H} viewBox={`0 0 ${w} ${ECO_HERO_H}`}>
        <path d={leftPath} stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 3" fill="none" />
        <path d={rightPath} stroke="#0F172A" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 3" fill="none" />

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

        <circle r="2.5" fill="#FF1A1A">
          <animateMotion dur="1.9s" repeatCount="indefinite" path={leftPath} />
        </circle>
        <circle r="2.5" fill="#FF1A1A">
          <animateMotion dur="1.9s" repeatCount="indefinite" path={rightPath} />
        </circle>
        <circle r="2.1" fill="#0284C7">
          <animateMotion dur="2.5s" repeatCount="indefinite" path={rightRev} />
        </circle>

        {nodes.map((node) => (
          <g
            key={node.label}
            className="cursor-pointer"
            onClick={() => onSatelliteAction(node.action)}
          >
            <circle cx={node.x} cy={cy} r={satR} fill="#FFFFFF" stroke="#0F172A" strokeOpacity="0.2" strokeWidth="1" />
            <circle cx={node.x} cy={cy} r="4.5" fill={node.color} />
            <text x={node.x} y={cy + satR + 15} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0F172A">
              {node.label}
            </text>
            <text x={node.x} y={cy + satR + 27} textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748B">
              {node.sub}
            </text>
          </g>
        ))}

        <text x={cx} y={cy + hubR + 18} textAnchor="middle" fontSize="10" fontWeight="800" fill="#FF1A1A">
          {meta.centerLabel}
        </text>
        <text x={cx} y={cy + hubR + 30} textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748B">
          {meta.centerSub}
        </text>
      </svg>

      <DotTapTarget anchor={anchor} label="แตะจุดกลางเพื่อส่งสัญญาณ" onTap={onDotTap} />

      <div className="absolute right-3.5 bottom-2.5 left-3.5 flex items-center justify-between border-t border-slate-900/[0.07] pt-1.5 text-[10px]">
        <span className="truncate font-semibold text-slate-500">แตะจุดซ้าย-ขวาเพื่อเชื่อมงานทันที</span>
        <Link href="/board" className="shrink-0 font-extrabold text-[#FF1A1A] hover:underline">
          บอร์ด ›
        </Link>
      </div>
    </SlideShell>
  );
}

/* ---------------- Slide 03: Interactive 3-Step Action Path ---------------- */
export function SlideEcoJourney({
  w,
  anchor,
  step,
  onSelectStep,
  onDotTap,
}: Omit<BaseProps, 'meta'> & {
  step: JourneyStep;
  onSelectStep: (s: JourneyStep) => void;
}) {
  const activeStep = JOURNEY_STEPS.find((s) => s.id === step) || JOURNEY_STEPS[0];
  const ringR = anchor.d / 2 + 10;
  const pips = [-135, -90, -45].map((deg, i) => ({
    id: JOURNEY_STEPS[i].id,
    x: r2(anchor.x + ringR * Math.cos((deg * Math.PI) / 180)),
    y: r2(anchor.y + ringR * Math.sin((deg * Math.PI) / 180)),
  }));

  const stepIcons = {
    BOARD: Send,
    CAPITAL: Layers,
    WALLET: LockOpen,
  };

  return (
    <SlideShell>
      <svg className="pointer-events-none absolute inset-0" width={w} height={ECO_HERO_H} viewBox={`0 0 ${w} ${ECO_HERO_H}`}>
        <circle cx={anchor.x} cy={anchor.y} r={ringR} fill="none" stroke="#0F172A" strokeOpacity="0.12" strokeWidth="1" />
        <circle
          cx={anchor.x}
          cy={anchor.y}
          r={ringR + 6}
          fill="none"
          stroke="#0F172A"
          strokeOpacity="0.14"
          strokeWidth="1"
          strokeDasharray="1 5"
        />
        {pips.map((p) => {
          const on = p.id === step;
          return (
            <circle
              key={p.id}
              cx={p.x}
              cy={p.y}
              r={on ? 5 : 3.5}
              fill={on ? activeStep.color : '#FFFFFF'}
              stroke={on ? activeStep.color : '#CBD5E1'}
              strokeWidth="1.5"
              style={{ transition: 'all 280ms cubic-bezier(0.32,0.72,0,1)' }}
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
          fill={activeStep.color}
        >
          {`${JOURNEY_STEPS.findIndex((s) => s.id === step) + 1} / ${JOURNEY_STEPS.length}`}
        </text>
      </svg>

      <DotTapTarget anchor={anchor} label="แตะเพื่อขยับขั้นถัดไป" onTap={onDotTap} />

      <div
        className="absolute top-3 bottom-3 left-3.5 flex flex-col justify-between"
        style={{ right: w >= 460 ? 156 : 114 }}
      >
        <div>
          <SlideTitle idx={3} title={ECO_SLIDE_TITLES[2]} />
          <p className="mt-1 text-[10.5px] leading-snug text-slate-500 line-clamp-2">
            {activeStep.desc}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {JOURNEY_STEPS.map((s) => {
            const on = s.id === step;
            const Icon = stepIcons[s.id] || Compass;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectStep(s.id)}
                className={`min-h-[48px] rounded-xl border px-1 py-1.5 text-center transition-all duration-200 cursor-pointer ${
                  on
                    ? 'bg-white shadow-2xs'
                    : 'border-slate-900/10 bg-[#FAFAFB] hover:border-slate-900/30'
                }`}
                style={on ? { borderColor: s.color } : undefined}
              >
                <Icon
                  className="mx-auto h-3.5 w-3.5"
                  style={{ color: on ? s.color : '#94A3B8' }}
                />
                <span className={`mt-1 block text-[10px] font-extrabold leading-tight ${on ? 'text-[#0F172A]' : 'text-slate-600'}`}>
                  {s.short}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between border-t border-slate-900/[0.07] pt-1.5 text-[10.5px]">
          <span className="truncate font-semibold text-slate-600">
            {activeStep.label}
          </span>
          <Link
            href={activeStep.href}
            className="shrink-0 font-extrabold hover:underline"
            style={{ color: activeStep.color }}
          >
            {activeStep.cta} ›
          </Link>
        </div>
      </div>
    </SlideShell>
  );
}
