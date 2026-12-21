'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';

type BuildingPresetKey = 'HOUSE_2F' | 'COMMERCIAL_3F' | 'RENOVATE';

const PRESETS: Record<
  BuildingPresetKey,
  { label: string; ratePerSqm: number; matRatio: number; laborRatio: number }
> = {
  HOUSE_2F: { label: 'บ้านพักอาศัย 2 ชั้น', ratePerSqm: 16500, matRatio: 0.54, laborRatio: 0.28 },
  COMMERCIAL_3F: { label: 'อาคารพาณิชย์ 3 ชั้น', ratePerSqm: 14800, matRatio: 0.56, laborRatio: 0.26 },
  RENOVATE: { label: 'รีโนเวท/ต่อเติม', ratePerSqm: 11200, matRatio: 0.50, laborRatio: 0.30 },
};

export const OmniBuildPluginView: React.FC = () => {
  const [presetKey, setPresetKey] = useState<BuildingPresetKey>('HOUSE_2F');
  const [areaSqm, setAreaSqm] = useState<number>(180);

  const preset = PRESETS[presetKey];
  const safeArea = Math.max(20, Math.min(5000, Number(areaSqm) || 0));
  const totalBoq = Math.round(safeArea * preset.ratePerSqm);
  const materialLayer1 = Math.round(totalBoq * preset.matRatio);
  const laborLayer1 = Math.round(totalBoq * preset.laborRatio);
  const totalLayer1 = materialLayer1 + laborLayer1;
  const layer2Margin = totalBoq - totalLayer1;
  const ubsReserve = Math.round(layer2Margin * 0.1);

  return (
    <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden">
      {/* Telemetry Strip */}
      <div className="px-4 py-2.5 bg-[#FAFAFB] border-b border-slate-900/[0.07] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#059669]" />
          <span className="text-[9.5px] font-mono font-bold tracking-[0.12em] uppercase text-[#059669]">
            LIVE • SKETCHUP 2026 .RBZ + WEB BOQ
          </span>
        </div>
        <span className="text-[9.5px] font-mono text-slate-500">
          ส่วนแบ่งผู้สร้างปลั๊กอิน 70% • ลิขสิทธิ์ IP 100%
        </span>
      </div>

      {/* Controls */}
      <div className="p-4 space-y-3 border-b border-slate-900/[0.07]">
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(PRESETS) as BuildingPresetKey[]).map((k) => {
            const active = presetKey === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setPresetKey(k)}
                className={`min-h-[36px] px-2 py-1.5 rounded-xl text-[11px] transition-all border ${
                  active
                    ? 'bg-white border-2 border-[#FF1A1A] text-[#0F172A] font-extrabold'
                    : 'bg-[#F8FAFC] border-slate-900/10 text-slate-600 font-medium hover:border-slate-900/25'
                }`}
              >
                {PRESETS[k].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="text-xs font-bold text-[#0F172A]">
            พื้นที่ใช้สอยรวม (ตร.ม.)
          </label>
          <input
            type="number"
            min={20}
            max={5000}
            value={areaSqm}
            onChange={(e) => setAreaSqm(Number(e.target.value))}
            className="w-28 min-h-[36px] px-3 rounded-xl border border-slate-900/15 focus:border-[#FF1A1A] focus:outline-none text-right font-mono font-bold text-sm text-[#0F172A] tabular-nums"
          />
        </div>
      </div>

      {/* Poster Number Summary */}
      <div className="p-4 border-b border-slate-900/[0.07] flex items-baseline justify-between gap-2">
        <div>
          <span className="text-[9.5px] font-mono uppercase tracking-[0.14em] text-slate-500 block mb-1">
            งบประมาณรวม 5D BOQ เบื้องต้น
          </span>
          <div className="text-[32px] sm:text-[38px] font-black leading-[0.88] tracking-[-0.04em] text-[#0F172A] tabular-nums">
            ฿{totalBoq.toLocaleString()}
          </div>
        </div>
        <span className="text-[11px] text-slate-500 tabular-nums">
          เฉลี่ย ฿{preset.ratePerSqm.toLocaleString()}/ตร.ม.
        </span>
      </div>

      {/* 1px Hairline Ledger Rows (No Box-in-Box) */}
      <div className="divide-y divide-slate-900/[0.07] text-xs">
        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <span className="font-mono font-bold text-[#FF1A1A] mr-1.5">01</span>
            <span className="font-bold text-[#0F172A]">ต้นทุนตรงชั้น 1 (วัสดุ มอก. + ค่าแรงงวด)</span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              ค่าของ ฿{materialLayer1.toLocaleString()} • ค่าแรง ฿{laborLayer1.toLocaleString()} (จ่ายตรงคู่ค้า)
            </p>
          </div>
          <span className="font-mono font-extrabold text-[#0F172A] tabular-nums shrink-0">
            ฿{totalLayer1.toLocaleString()}
          </span>
        </div>

        <div className="px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <span className="font-mono font-bold text-[#FF1A1A] mr-1.5">02</span>
            <span className="font-bold text-[#0F172A]">ชั้นที่ 2 ค่าบริหาร กำไรสุทธิ &amp; คลังพัก 2/3</span>
            <p className="text-[11px] text-slate-500 mt-0.5">
              รวมกันสำรองกองทุน UBS 10% (฿{ubsReserve.toLocaleString()})
            </p>
          </div>
          <span className="font-mono font-extrabold text-[#059669] tabular-nums shrink-0">
            ฿{layer2Margin.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Direct Link to Live Project BOQ Card */}
      <div className="px-4 py-3 bg-[#FAFAFB] border-t border-slate-900/[0.07] flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-600 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#059669] shrink-0" />
          รองรับ 4 ช่องทางมูลค่า (โอน, เงินสดมีพยาน, USDT, Dot Coin)
        </span>
        <Link
          href="/project/cmua9zbbx000hvimsitzkoqoc"
          className="min-h-[36px] px-3 inline-flex items-center gap-1 rounded-xl border border-slate-900/15 bg-white hover:border-[#FF1A1A] text-[11px] font-bold text-[#0F172A] shrink-0 transition-colors"
        >
          <span>ดูหน้าโครงการจริง</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#FF1A1A]" />
        </Link>
      </div>
    </div>
  );
};
