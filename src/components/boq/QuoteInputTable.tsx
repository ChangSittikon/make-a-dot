'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, CopyCheck, ChevronDown } from 'lucide-react';
import type { DivisionBenchmark } from '@/lib/boq/types';

interface QuoteInputTableProps {
  boqDocumentId: string;
  divisions: DivisionBenchmark[];
  onCompared: (payload: { quote: unknown; comparison: unknown }) => void;
}

export default function QuoteInputTable({
  boqDocumentId,
  divisions,
  onCompared,
}: QuoteInputTableProps) {
  const [contractorName, setContractorName] = useState('');
  const [quoteRefNo, setQuoteRefNo] = useState('');
  const [values, setValues] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [showEstimateNotes, setShowEstimateNotes] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const visibleDivisions = useMemo(
    () => divisions.filter((d) => d.benchmarkSatang > 0 || (Number(values[d.divisionCode]) || 0) > 0),
    [divisions, values]
  );

  const estimatedDivisions = useMemo(
    () => visibleDivisions.filter((d) => d.estimateLineCount > 0),
    [visibleDivisions]
  );

  const liveTotalThb = useMemo(
    () =>
      visibleDivisions.reduce((sum, d) => {
        const n = Number(values[d.divisionCode] ?? '');
        return sum + (Number.isFinite(n) && n > 0 ? n : 0);
      }, 0),
    [visibleDivisions, values]
  );

  const benchmarkTotalThb = useMemo(
    () => visibleDivisions.reduce((sum, d) => sum + d.benchmarkSatang / 100, 0),
    [visibleDivisions]
  );

  const fillBenchmark = () => {
    const next: Record<string, string> = {};
    for (const d of divisions) {
      if (d.benchmarkSatang > 0) {
        next[d.divisionCode] = String(Math.round(d.benchmarkSatang / 100));
      }
    }
    setValues(next);
    setErrorMsg(null);
  };

  const resetAll = () => {
    setValues({});
    setErrorMsg(null);
  };

  const triggerShake = (text: string) => {
    setErrorMsg(text);
    setShake(true);
    window.setTimeout(() => setShake(false), 380);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contractorName.trim()) {
      triggerShake('กรุณาระบุชื่อผู้รับเหมาหรือทีมช่างก่อนตรวจ');
      return;
    }

    const entries = divisions
      .map((d) => {
        const raw = Number((values[d.divisionCode] ?? '').replace(/,/g, '').trim());
        const thb = Number.isFinite(raw) && raw > 0 ? raw : 0;
        return {
          divisionCode: d.divisionCode,
          quotedLabel: d.nameTh,
          quotedAmountSatang: Math.round(thb * 100),
        };
      })
      .filter((entry) => entry.quotedAmountSatang > 0);

    if (entries.length === 0) {
      triggerShake('กรุณากรอกยอดอย่างน้อย 1 หมวดก่อนกดเทียบราคา');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/boq/${boqDocumentId}/quotes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractorName: contractorName.trim(),
          quoteRefNo: quoteRefNo.trim() || undefined,
          entries,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerShake(data?.error || 'บันทึกการเทียบราคาไม่สำเร็จ');
      } else {
        onCompared({ quote: data.quote, comparison: data.comparison });
      }
    } catch {
      triggerShake('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองอีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A] transition-transform ${
        shake ? 'animate-[madDotShake_0.35s_ease]' : ''
      }`}
    >
      <div className="space-y-2 pb-3 border-b border-slate-900/[0.07]">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[10px] font-bold tracking-[0.14em] text-slate-500">
            <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">02</span>
            กรอกราคาช่าง
          </div>
          <div className="flex items-center gap-3 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={fillBenchmark}
              className="min-h-[36px] text-[#0284C7] hover:underline inline-flex items-center gap-1"
            >
              <CopyCheck className="w-3.5 h-3.5" />
              <span>เติมราคากลาง</span>
            </button>
            <button
              type="button"
              onClick={resetAll}
              className="min-h-[36px] text-slate-500 hover:text-[#0F172A] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ล้าง</span>
            </button>
          </div>
        </div>
        <h2 className="text-[15px] font-black tracking-tight text-[#0F172A]">
          เทียบราคาช่างทีละหมวด
        </h2>
        <p className="text-[11px] text-slate-500">
          ใส่ยอดก่อนบวกค่าดำเนินการและภาษี เพื่อเทียบกับต้นทุนจริง
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 py-3 border-b border-slate-900/[0.07]">
        <label className="block">
          <span className="text-[10px] font-bold text-slate-500">
            ชื่อผู้รับเหมาหรือทีมช่าง
          </span>
          <input
            type="text"
            value={contractorName}
            onChange={(e) => setContractorName(e.target.value)}
            placeholder="เช่น บริษัท ก่อสร้างไทย จำกัด"
            className="mt-0.5 w-full min-h-[40px] bg-transparent border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none text-sm font-semibold text-[#0F172A] placeholder:text-slate-400"
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-bold text-slate-500">
            เลขที่ใบเสนอราคา (ไม่บังคับ)
          </span>
          <input
            type="text"
            value={quoteRefNo}
            onChange={(e) => setQuoteRefNo(e.target.value)}
            placeholder="เช่น QT-2569-014"
            className="mt-0.5 w-full min-h-[40px] bg-transparent border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none text-sm font-semibold text-[#0F172A] placeholder:text-slate-400"
          />
        </label>
      </div>

      <div className="divide-y divide-slate-900/[0.07]">
        {visibleDivisions.map((d) => {
          const benchThb = Math.round(d.benchmarkSatang / 100);
          return (
            <div
              key={d.divisionCode}
              className="py-2.5 flex items-center justify-between gap-2.5"
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-[#0F172A] leading-snug break-words">
                  <span className="text-[#FF1A1A] font-extrabold mr-1.5 tabular-nums">
                    {d.divisionCode}
                  </span>
                  {d.nameTh}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                  กลาง ฿{benchThb.toLocaleString('th-TH')}
                </div>
              </div>

              <div className="w-[116px] shrink-0 flex items-center border-b border-slate-900/20 focus-within:border-[#FF1A1A]">
                <span className="text-xs font-bold text-slate-400 mr-1">฿</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  aria-label={`ราคาเสนอหมวด ${d.divisionCode}`}
                  value={values[d.divisionCode] ?? ''}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [d.divisionCode]: e.target.value }))
                  }
                  placeholder="0"
                  className="w-full min-h-[40px] bg-transparent outline-none text-right text-sm font-bold text-[#0F172A] tabular-nums"
                />
              </div>
            </div>
          );
        })}
      </div>

      {estimatedDivisions.length > 0 && (
        <div className="border-t border-slate-900/[0.07] pt-1">
          <button
            type="button"
            aria-expanded={showEstimateNotes}
            onClick={() => setShowEstimateNotes((prev) => !prev)}
            className="w-full min-h-[36px] flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600 hover:text-[#0F172A]"
          >
            <span>ดูหมวดที่มีรายการประมาณการ ({estimatedDivisions.length} หมวด)</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 transition-transform ${
                showEstimateNotes ? 'rotate-180 text-[#FF1A1A]' : ''
              }`}
            />
          </button>
          {showEstimateNotes && (
            <ul className="pb-2 space-y-1 text-[11px] text-slate-500">
              {estimatedDivisions.map((d) => (
                <li key={d.divisionCode} className="flex justify-between gap-2">
                  <span className="truncate">
                    {d.divisionCode} {d.nameTh}
                  </span>
                  <span className="shrink-0 tabular-nums font-semibold text-[#D97706]">
                    ประมาณการ {d.estimateLineCount} บรรทัด
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="pt-3.5 mt-1 border-t border-slate-900/[0.07] space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-500">ยอดที่กรอก / ต้นทุนกลาง</span>
          <span className="text-sm font-black tabular-nums text-[#0F172A]">
            ฿{Math.round(liveTotalThb).toLocaleString('th-TH')}{' '}
            <span className="text-slate-400 font-medium text-xs">
              / ฿{Math.round(benchmarkTotalThb).toLocaleString('th-TH')}
            </span>
          </span>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full min-h-[44px] px-5 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] disabled:opacity-60"
        >
          <span>{submitting ? 'กำลังตรวจเทียบ...' : 'ตรวจใบเสนอราคาทันที'}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {errorMsg && (
        <p className="mt-2 text-xs font-semibold text-[#FF1A1A]">{errorMsg}</p>
      )}
    </form>
  );
}
