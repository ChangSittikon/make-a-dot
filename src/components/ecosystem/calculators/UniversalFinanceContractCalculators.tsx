'use client';

import React, { useState } from 'react';
import { AlertTriangle, Check, ChevronDown } from 'lucide-react';

export const FinanceTaxCalculator: React.FC = () => {
  const [annualRev, setAnnualRev] = useState(1650000);
  const [monthlyExpense, setMonthlyExpense] = useState(45000);
  const [cashReserve, setCashReserve] = useState(270000);
  const [showDetail, setShowDetail] = useState(false);

  const runwayMonths = monthlyExpense > 0 ? (cashReserve / monthlyExpense).toFixed(1) : '0.0';
  const withholdingTax3 = Math.round(annualRev * 0.03).toLocaleString('th-TH');
  const isVatAlert = annualRev >= 1800000;
  const isVatWarning = annualRev >= 1500000 && !isVatAlert;

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
            เงินสำรองอยู่ได้
          </span>
          <div className="text-[36px] font-black leading-[0.9] tracking-[-0.04em] text-[#FF1A1A] tabular-nums mt-1">
            {runwayMonths}
            <span className="text-base font-bold text-slate-500 ml-1">เดือน</span>
          </div>
        </div>
        <div className="text-right pl-3 border-l border-slate-900/[0.07]">
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
            กันภาษี 3%
          </span>
          <div className="text-lg font-black text-[#0F172A] tabular-nums mt-1">
            ฿{withholdingTax3}
          </div>
        </div>
      </div>

      {(isVatWarning || isVatAlert) && (
        <div
          className={`rounded-[18px] bg-white border px-3.5 py-2.5 flex items-start gap-2 text-xs font-bold ${
            isVatAlert
              ? 'border-[#FF1A1A]/40 text-[#FF1A1A]'
              : 'border-[#D97706]/40 text-[#D97706]'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {isVatAlert
              ? 'รายได้เกิน 1.8 ล้านบาทแล้ว ต้องจดภาษีมูลค่าเพิ่ม 7% ภายใน 30 วัน'
              : 'รายได้แตะ 1.5 ล้านบาทแล้ว ใกล้เกณฑ์จดภาษีมูลค่าเพิ่ม 1.8 ล้านบาท'}
          </span>
        </div>
      )}

      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-2.5 text-xs">
        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600 block mb-1">รายได้ทั้งปี (บาท)</span>
            <input
              type="number"
              value={annualRev}
              onChange={(e) => setAnnualRev(Number(e.target.value) || 0)}
              className="w-full min-h-[40px] rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A]"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold text-slate-600 block mb-1">รายจ่าย/เดือน</span>
            <input
              type="number"
              value={monthlyExpense}
              onChange={(e) => setMonthlyExpense(Number(e.target.value) || 0)}
              className="w-full min-h-[40px] rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A]"
            />
          </label>
        </div>
        <label className="block">
          <span className="text-[11px] font-bold text-slate-600 block mb-1">เงินสดสำรองที่มี (บาท)</span>
          <input
            type="number"
            value={cashReserve}
            onChange={(e) => setCashReserve(Number(e.target.value) || 0)}
            className="w-full min-h-[40px] rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A]"
          />
        </label>
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showDetail}
          onClick={() => setShowDetail((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูเกณฑ์ปลอดภัยและรายละเอียดภาษี
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showDetail ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>
        {showDetail && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-900/[0.07] space-y-2 text-xs text-slate-600 leading-relaxed">
            <p>
              สายป่านเงินสด (Runway) ควรได้อย่างน้อย 6 เดือน หากรายได้สะสมเกิน 1,800,000 บาทต่อปี ต้องจดทะเบียนภาษีมูลค่าเพิ่ม (VAT 7%) ภายใน 30 วัน
            </p>
            <p>ภาษีหัก ณ ที่จ่าย 3% ที่ถูกหักไว้สามารถเก็บหนังสือรับรองไปยื่นขอคืนหรือเครดิตภาษีสิ้นปีได้</p>
          </div>
        )}
      </div>
    </div>
  );
};

export const ContractRedlineChecklist: React.FC = () => {
  const [checks, setChecks] = useState<Record<string, boolean>>({ c1: true, c2: true });
  const [showTerms, setShowTerms] = useState(false);

  const items = [
    { k: 'c1', label: 'จำกัดจำนวนครั้งแก้งานไม่เกิน 2-3 ครั้ง', term: 'Revision Cap' },
    { k: 'c2', label: 'เก็บมัดจำ 20-30% ก่อนเริ่มงาน', term: 'Deposit Clause' },
    { k: 'c3', label: 'เพดานค่าปรับล่าช้าไม่เกิน 10% ของค่างาน', term: 'Penalty Cap' },
    { k: 'c4', label: 'จำกัดความรับผิดชอบไม่เกินมูลค่าสัญญา', term: 'Liability Cap' },
    { k: 'c5', label: 'ส่งสรุปข้อตกลงเป็นลายลักษณ์อักษรทุกครั้ง', term: 'Paper Trail' },
  ];

  const doneCount = items.filter((item) => checks[item.k]).length;
  const toggle = (k: string) => setChecks((prev) => ({ ...prev, [k]: !prev[k] }));

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#0F172A]">เช็กก่อนเซ็นสัญญา</span>
        <span className="text-sm font-black font-mono text-[#FF1A1A] tabular-nums">
          {doneCount}/{items.length}
        </span>
      </div>

      <div className="rounded-[22px] bg-white border border-slate-900/10 divide-y divide-slate-900/[0.07] overflow-hidden">
        {items.map((item) => {
          const isChecked = !!checks[item.k];
          return (
            <button
              key={item.k}
              type="button"
              aria-pressed={isChecked}
              onClick={() => toggle(item.k)}
              className="w-full min-h-[48px] px-4 py-2.5 flex items-center gap-3 text-left hover:bg-[#FAFAFB]"
            >
              <span
                className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                  isChecked
                    ? 'bg-[#FF1A1A] border-[#FF1A1A] text-white'
                    : 'border-slate-900/20 text-transparent'
                }`}
              >
                <Check className="w-3 h-3" />
              </span>
              <span className={`text-xs leading-snug ${isChecked ? 'font-bold text-[#0F172A]' : 'text-slate-600'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showTerms}
          onClick={() => setShowTerms((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูศัพท์สัญญาภาษาอังกฤษเทียบแต่ละข้อ
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showTerms ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>
        {showTerms && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-900/[0.07] divide-y divide-slate-900/[0.07] text-[11px]">
            {items.map((item) => (
              <div key={item.k} className="py-2 flex items-center justify-between gap-2">
                <span className="text-slate-600">{item.label}</span>
                <span className="font-mono font-bold text-[#0F172A] shrink-0">{item.term}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
