import React, { useId } from 'react';

/**
 * Nong Dot rail icons — 14 vector marks for the /ecosystem left rail.
 * - ชาวบ้าน1 / ชาวบ้าน2: full Nong Dot centred in the rail (viewBox 0 0 88 54)
 * - 12 deep lanes: Nong Dot peeking from the left screen edge wearing the gear of each lane (viewBox 0 0 88 76)
 * Shared anatomy: ball centred so the face stays centred on the visible body; gear drawn with one hairline ink weight.
 */

const INK = '#0F172A';
const GOLD = '#D97706';
const GREEN = '#059669';
const RED_TOP = '#FF7A6E';
const RED_MID = '#FF1A1A';
const RED_LOW = '#B80E0E';

const S = {
  stroke: INK,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
};

const RedBall: React.FC<{
  cx: number;
  cy: number;
  r: number;
  hx: number;
  hy: number;
  hrx: number;
  hry: number;
  gradId: string;
}> = ({ cx, cy, r, hx, hy, hrx, hry, gradId }) => (
  <>
    <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />
    <ellipse cx={hx} cy={hy} rx={hrx} ry={hry} fill="#fff" opacity=".34" transform={`rotate(-28 ${hx} ${hy})`} />
  </>
);

/** Calm, composed face for the 12 deep lanes: level brows, steady gaze, closed confident smile. */
const DeepFace: React.FC = () => (
  <>
    <circle cx="8.6" cy="34.2" r="4.6" fill="#FFFDFD" />
    <circle cx="21.4" cy="34.2" r="4.6" fill="#FFFDFD" />
    <circle cx="9.8" cy="34.5" r="2.25" fill={INK} />
    <circle cx="22.6" cy="34.5" r="2.25" fill={INK} />
    <circle cx="10.5" cy="33.7" r=".78" fill="#fff" />
    <circle cx="23.3" cy="33.7" r=".78" fill="#fff" />
    <path
      d="M5.6 27.9 Q8.6 27.2 11.6 27.9 M18.4 27.9 Q21.4 27.2 24.4 27.9"
      fill="none"
      stroke={INK}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M10.6 41.8 Q15 44.2 19.4 41.8"
      fill="none"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </>
);

/** ชาวบ้าน1: friendly, wide grin, waving hand with motion lines. */
const VillagerOneArt: React.FC<{ gradId: string }> = ({ gradId }) => (
  <>
    <circle cx="37.5" cy="30" r="4.7" fill="#fff" />
    <circle cx="50.5" cy="30" r="4.7" fill="#fff" />
    <circle cx="38.6" cy="30.4" r="2.4" fill={INK} />
    <circle cx="51.6" cy="30.4" r="2.4" fill={INK} />
    <circle cx="39.4" cy="29.4" r=".8" fill="#fff" />
    <circle cx="52.4" cy="29.4" r=".8" fill="#fff" />
    <path d="M38.5 37.6 Q44 44 49.5 37.6 Z" fill={INK} />
    <path d="M40.2 38.8 Q44 40.2 47.8 38.8" stroke="#fff" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    <circle cx="66.5" cy="21.5" r="6.2" fill={`url(#${gradId})`} stroke="#fff" strokeWidth="1.6" />
    <path
      d="M73 13.5 q3.2 3 2.3 7.2 M76 10.6 q5 4.8 3.4 11.2"
      fill="none"
      stroke={INK}
      strokeWidth="1.3"
      strokeLinecap="round"
      opacity=".75"
    />
  </>
);

/** ชาวบ้าน2: same Nong Dot, calmer face (level brows, soft closed smile) and a steady raised hand. */
const VillagerTwoArt: React.FC<{ gradId: string }> = ({ gradId }) => (
  <>
    <circle cx="37.5" cy="30.2" r="4.7" fill="#FFFDFD" />
    <circle cx="50.5" cy="30.2" r="4.7" fill="#FFFDFD" />
    <circle cx="38.8" cy="30.7" r="2.35" fill={INK} />
    <circle cx="51.8" cy="30.7" r="2.35" fill={INK} />
    <circle cx="39.6" cy="29.8" r=".78" fill="#fff" />
    <circle cx="52.6" cy="29.8" r=".78" fill="#fff" />
    <path
      d="M34.4 24.9 Q37.8 24.2 41.2 24.9 M53.6 24.9 Q50.2 24.2 46.8 24.9"
      fill="none"
      stroke={INK}
      strokeWidth="1.55"
      strokeLinecap="round"
    />
    <path
      d="M40.4 39.4 Q44 41.7 47.6 39.4"
      fill="none"
      stroke={INK}
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <circle cx="66.5" cy="21.5" r="6.2" fill={`url(#${gradId})`} stroke="#fff" strokeWidth="1.6" />
  </>
);

/** Gear worn by each deep lane, anchored to the shared head (ball cx 15, cy 32, r 24). */
const DEEP_GEAR: Record<string, React.ReactNode> = {
  /* 01 ก่อสร้าง — หมวกเซฟตี้ขาว */
  construction: (
    <>
      <path d="M-1 21 C-1 8 5 1 15 1 C25 1 31 8 31 21 Z" fill="#fff" {...S} strokeWidth="1.6" />
      <path d="M15 2 V20 M7.5 6.5 C5.5 10 5 15 5 19.5 M22.5 6.5 C24.5 10 25 15 25 19.5" stroke={INK} strokeWidth="1.1" fill="none" opacity=".35" />
      <rect x="-5" y="19" width="41" height="5" rx="2.5" fill="#fff" {...S} strokeWidth="1.6" />
    </>
  ),
  /* 02 การแพทย์ — หมวกพยาบาลกากบาท */
  ind_02: (
    <>
      <path d="M2 20 C2 11 7.5 5 15 5 C22.5 5 28 11 28 20 Z" fill="#fff" {...S} strokeWidth="1.6" />
      <path d="M15 9.5 v6 M12 12.5 h6" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
      <rect x="1" y="18.5" width="28" height="4" rx="1.4" fill="#fff" {...S} strokeWidth="1.6" />
    </>
  ),
  /* 03 เทคโนโลยี — ชุดหูฟังพร้อมไมค์และคลื่นสัญญาณ */
  ind_03: (
    <>
      <path d="M-3 30 C-1 0 31 0 33 30" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="29.8" y="27" width="6" height="13.5" rx="3" fill={INK} />
      <circle cx="32.8" cy="30.6" r="1.2" fill={GREEN} />
      <path d="M32.5 40 C32.5 46 30.5 47.5 28.6 45.6" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="28" cy="44.8" r="2.1" fill={INK} />
      <path d="M38.5 12 a6.5 6.5 0 015.5 -5.5 M39.5 16 a9.5 9.5 0 018 -8" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  /* 04 การศึกษา — หมวก学士พู่ทอง */
  ind_04: (
    <>
      <path d="M3.5 16 C4.5 24.5 25.5 24.5 26.5 16 Z" fill={INK} />
      <path d="M-7 11 L15 1 L37 11 L15 21 Z" fill={INK} />
      <path d="M35.5 12 C37 16 36.5 21 34 23.5" stroke={GOLD} strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <circle cx="33.5" cy="25.5" r="2.3" fill={GOLD} />
    </>
  ),
  /* 05 อาหาร — หมวกเชฟ */
  ind_05: (
    <>
      <circle cx="7" cy="13" r="6.5" fill="#fff" {...S} strokeWidth="1.6" />
      <circle cx="15" cy="7.5" r="7.5" fill="#fff" {...S} strokeWidth="1.6" />
      <circle cx="23" cy="13" r="6.5" fill="#fff" {...S} strokeWidth="1.6" />
      <rect x="3.5" y="15.5" width="23" height="9" rx="2.5" fill="#fff" {...S} strokeWidth="1.6" />
    </>
  ),
  /* 06 เกษตรกรรม — หมวกฟางพร้อมใบไม้ */
  ind_06: (
    <>
      <path d="M1 18 C1 8 7 3 15 3 C23 3 29 8 29 18 Z" fill="#fff" {...S} strokeWidth="1.6" />
      <ellipse cx="15" cy="18" rx="26" ry="5.5" fill="#fff" {...S} strokeWidth="1.6" />
      <path d="M-6 17 C4 21 26 21 36 17" stroke={INK} strokeWidth="1.1" fill="none" opacity=".35" />
      <path d="M26 3 C29 -2 35 -4 39 -1 C37 4 32 6 26 3 Z" fill={GREEN} />
    </>
  ),
  /* 07 ขนส่ง — หมวกแก๊ปพนักงานส่งของ */
  ind_07: (
    <>
      <path d="M1 20 C1 9 8 4 16 4 C24 4 31 9 31 20 Z" fill={INK} />
      <path d="M16 20 C26 20 36 21 44 25 L42 28 C35 24 26 23 16 23 Z" fill={INK} />
      <circle cx="16" cy="12" r="2.8" fill="#fff" />
    </>
  ),
  /* 08 การเงิน — หมวกสูงพร้อมเหรียญ */
  ind_08: (
    <>
      <rect x="5" y="-1" width="20" height="20" rx="3" fill={INK} />
      <rect x="5" y="13" width="20" height="4" fill={GOLD} />
      <rect x="-4" y="18" width="40" height="5" rx="2.5" fill={INK} />
      <circle cx="42" cy="44" r="6.2" fill={GOLD} stroke="#fff" strokeWidth="1.6" />
      <path d="M42 40.8 v6.4 M39.8 42.6 h4.4 M39.8 44.8 h4.4" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" />
    </>
  ),
  /* 09 ท่องเที่ยว — หมวกซาฟารีพร้อมกล้อง */
  ind_09: (
    <>
      <path d="M2 19 C2 9 8 4 15 4 C22 4 28 9 28 19 Z" fill="#fff" {...S} strokeWidth="1.6" />
      <path d="M-6 18 C2 23 28 23 36 18 L38 22 C28 27 2 27 -8 22 Z" fill="#fff" {...S} strokeWidth="1.6" />
      <path d="M0 17 C6 19 24 19 30 17" stroke={INK} strokeWidth="1.1" fill="none" opacity=".35" />
      <rect x="34" y="40" width="15" height="10" rx="2.2" fill={INK} />
      <circle cx="41.5" cy="45" r="3" fill="#fff" />
      <circle cx="41.5" cy="45" r="1.2" fill={INK} />
      <rect x="38" y="38.2" width="5.5" height="2.4" rx="1.2" fill={INK} />
    </>
  ),
  /* 10 โรงงาน — แว่นเชื่อมพร้อมประกายไฟ */
  ind_10: (
    <>
      <path d="M-4 19 C6 11 24 11 34 18" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="7.5" cy="13" r="6.5" fill="#F8FAFC" {...S} strokeWidth="2.4" />
      <circle cx="23.5" cy="13" r="6.5" fill="#F8FAFC" {...S} strokeWidth="2.4" />
      <path d="M14 12.5 h3" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M41 0 l1.3 2.7 2.7 1.3 -2.7 1.3 -1.3 2.7 -1.3 -2.7 -2.7 -1.3 2.7 -1.3z" fill={GOLD} />
    </>
  ),
  /* 11 สื่อ/บันเทิง — หมวกเบเร่ต์พร้อมไมค์ */
  ind_11: (
    <>
      <ellipse cx="15" cy="9.5" rx="20" ry="7.5" fill={INK} transform="rotate(-8 15 9.5)" />
      <path d="M14 2.5 C14 0 16 -1 17 0" stroke={INK} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <rect x="34" y="39" width="7.5" height="12" rx="3.75" fill={INK} />
      <path d="M32 45 a6.2 6.2 0 0011.5 0" stroke={INK} strokeWidth="1.8" fill="none" />
      <path d="M38 51.5 v3.5" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  /* 12 กฎหมาย — วิกผู้พิพากษาพร้อมค้อน */
  ind_12: (
    <>
      <ellipse cx="15" cy="11" rx="19" ry="7.5" fill="#fff" {...S} strokeWidth="1.6" />
      <circle cx="-1" cy="19" r="5.2" fill="#fff" {...S} strokeWidth="1.6" />
      <circle cx="0" cy="27" r="4.8" fill="#fff" {...S} strokeWidth="1.6" />
      <g transform="rotate(-28 42 44)">
        <rect x="35" y="36" width="14" height="6.5" rx="1.8" fill={INK} />
        <rect x="40.5" y="42.5" width="3" height="11" rx="1.2" fill={INK} />
      </g>
    </>
  ),
};

interface NongDotRailIconProps {
  /** Sidebar tab id used by NdToolsTab: highlight | universal | construction | ind_02 ... ind_12 */
  tabId: string;
  className?: string;
}

export const NongDotRailIcon: React.FC<NongDotRailIconProps> = ({ tabId, className }) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `nd-rail-red-${uid}`;

  const isVillager = tabId === 'highlight' || tabId === 'universal';
  const gear = DEEP_GEAR[tabId];
  if (!isVillager && !gear) return null;

  return (
    <svg
      viewBox={isVillager ? '0 0 88 54' : '0 0 88 76'}
      className={className ?? 'block h-full w-full'}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="24%" r="85%">
          <stop offset="0" stopColor={RED_TOP} />
          <stop offset="0.45" stopColor={RED_MID} />
          <stop offset="1" stopColor={RED_LOW} />
        </radialGradient>
      </defs>
      {isVillager ? (
        <>
          <RedBall cx={44} cy={32} r={20.5} hx={37.5} hy={23.5} hrx={7.2} hry={3.9} gradId={gradId} />
          {tabId === 'highlight' ? <VillagerOneArt gradId={gradId} /> : <VillagerTwoArt gradId={gradId} />}
        </>
      ) : (
        <>
          <RedBall cx={15} cy={32} r={24} hx={7.5} hy={21} hrx={8.6} hry={4.6} gradId={gradId} />
          <DeepFace />
          {gear}
        </>
      )}
    </svg>
  );
};

export default NongDotRailIcon;
