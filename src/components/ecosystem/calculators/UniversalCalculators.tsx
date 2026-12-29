'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export {
  FinanceTaxCalculator,
  ContractRedlineChecklist,
} from './UniversalFinanceContractCalculators';
export {
  PyramidPitchGenerator,
  AntiPhishingShield,
  UltradianBurnoutTimer,
  ReskillSprintTracker,
} from './UniversalCalculatorsMore';

export const TcoBatnaCalculator: React.FC = () => {
  const [q1, setQ1] = useState(100000);
  const [q2, setQ2] = useState(95000);
  const [q3, setQ3] = useState(105000);
  const [hiddenCost2, setHiddenCost2] = useState(12000);
  const [showScript, setShowScript] = useState(false);

  const vendors = [
    { id: 1, name: 'เจ้าที่ 1', price: q1, extra: 2000, setPrice: setQ1, total: q1 + 2000 },
    { id: 2, name: 'เจ้าที่ 2', price: q2, extra: hiddenCost2, setPrice: setQ2, total: q2 + hiddenCost2 },
    { id: 3, name: 'เจ้าที่ 3', price: q3, extra: 1000, setPrice: setQ3, total: q3 + 1000 },
  ];
  const winner = vendors.reduce((best, cur) => (cur.total < best.total ? cur : best));

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
            รวมค่าใช้จ่ายแฝงแล้ว คุ้มสุด
          </span>
          <div className="text-[32px] font-black leading-[0.9] tracking-[-0.04em] text-[#FF1A1A] tabular-nums mt-1">
            ฿{winner.total.toLocaleString('th-TH')}
          </div>
        </div>
        <span className="text-xs font-bold text-[#059669] shrink-0">{winner.name}</span>
      </div>

      <div className="rounded-[22px] bg-white border border-slate-900/10 divide-y divide-slate-900/[0.07] overflow-hidden">
        {vendors.map((vendor) => {
          const isBest = vendor.id === winner.id;
          return (
            <div key={vendor.id} className="px-4 py-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F172A]">
                  {vendor.name}
                  {isBest && (
                    <span className="ml-2 text-[10px] font-bold text-[#059669]">
                      คุ้มสุด
                    </span>
                  )}
                </span>
                <span className="text-xs font-mono font-bold text-[#0F172A] tabular-nums">
                  รวม ฿{vendor.total.toLocaleString('th-TH')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="block">
                  <span className="text-[10.5px] text-slate-500 block mb-1">ราคาเสนอ (บาท)</span>
                  <input
                    type="number"
                    value={vendor.price}
                    onChange={(e) => vendor.setPrice(Number(e.target.value) || 0)}
                    className="w-full min-h-[38px] rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A]"
                  />
                </label>
                {vendor.id === 2 ? (
                  <label className="block">
                    <span className="text-[10.5px] text-slate-500 block mb-1">ค่าส่ง/ค่าแฝง</span>
                    <input
                      type="number"
                      value={hiddenCost2}
                      onChange={(e) => setHiddenCost2(Number(e.target.value) || 0)}
                      className="w-full min-h-[38px] rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A]"
                    />
                  </label>
                ) : (
                  <div className="flex flex-col justify-end pb-2 text-[11px] text-slate-500 tabular-nums">
                    ค่าส่ง/ค่าแฝง +฿{vendor.extra.toLocaleString('th-TH')}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showScript}
          onClick={() => setShowScript((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูข้อความขอเครดิตและวิธีคิดต้นทุนรวม
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showScript ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showScript && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-900/[0.07] space-y-2 text-xs text-slate-700 leading-relaxed">
            <span className="font-bold text-[#0F172A] block">
              ตัวอย่างข้อความขอเครดิต 30-60 วัน
            </span>
            <p className="italic text-slate-600">
              &ldquo;ทางเราสั่งซื้อตามปริมาณงานโครงการต่อเนื่อง ขออนุมัติเปิดวงเงินเครดิต 45 วัน วางบิลทุกสิ้นเดือน ชำระตรงเวลา 100%&rdquo;
            </p>
            <p className="text-[11px] text-slate-500 pt-1">
              คิดรวมราคาสินค้า บวกค่าส่ง ค่าดูแล และเวลาที่เสียจริง (TCO) ก่อนตัดสินใจ พร้อมตั้งราคาถอนตัวไว้ล่วงหน้า (BATNA)
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const ParetoTimeCalculator: React.FC = () => {
  const [showNaming, setShowNaming] = useState(false);

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-2">
        <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
          ช่วงเวลาลุยงานสำคัญที่สุดของวัน
        </span>
        <div className="text-[28px] font-black leading-[0.95] tracking-[-0.03em] text-[#FF1A1A] tabular-nums">
          09:00 - 10:30 น.
        </div>
        <p className="text-xs text-slate-600 leading-relaxed pt-1">
          ปิดแจ้งเตือน 90 นาทีแล้วทำเฉพาะงานหลักที่สร้างผลลัพธ์มากที่สุด จากนั้นเผื่อเวลาฉุกเฉินไว้อีก 20%
        </p>
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showNaming}
          onClick={() => setShowNaming((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูสูตรตั้งชื่อไฟล์ให้ค้นเจอใน 10 วินาที
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showNaming ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>
        {showNaming && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-900/[0.07] space-y-2 text-xs text-slate-600">
            <code className="block bg-[#FAFAFB] border border-slate-900/10 rounded-xl px-3 py-2 font-mono text-[11px] font-bold text-[#0F172A] break-all">
              YYYYMMDD_CLIENT_PROJECT_VERSION
            </code>
            <p className="text-[11px] leading-relaxed">
              หลักพาเรโต 20/80: คัด 20% ของงานที่สร้างผลลัพธ์ 80% มาทำในบล็อก Deep Work 90 นาทีก่อนเสมอ
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
