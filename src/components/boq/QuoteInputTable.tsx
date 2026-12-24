'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw, CopyCheck } from 'lucide-react';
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const visibleDivisions = useMemo(
    () => divisions.filter((d) => d.benchmarkSatang > 0 || (Number(values[d.divisionCode]) || 0) > 0),
    [divisions, values]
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
      className={`rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900 transition-transform ${
        shake ? 'animate-[madDotShake_0.35s_ease]' : ''
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div>
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            <span className="text-[#FF1A1A] font-black mr-1.5">02</span>
            QUOTE CHECK · 12 DIVISIONS
          </div>
          <h2 className="mt-1 text-base font-black tracking-tight text-slate-900">
            ใบเสนอราคาช่างแพง ถูก หรือขาดหมวดไหน
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            กรอกราคาก่อน Factor F และ VAT 7% เพื่อเทียบกับต้นทุนตรง BF-1
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold shrink-0">
          <button
            type="button"
            onClick={fillBenchmark}
            className="min-h-[36px] text-[#0284C7] hover:underline inline-flex items-center gap-1"
          >
            <CopyCheck className="w-3.5 h-3.5" />
            <span>เติมเท่าราคากลาง</span>
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="min-h-[36px] text-slate-500 hover:text-slate-900 inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ล้าง</span>
          </button>
        </div>
      </div>

      {/* Contractor Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3.5 border-b border-slate-900/[0.07]">
        <label className="block">
          <span className="text-[9.5px] font-bold tracking-[0.12em] uppercase text-slate-500">
            ชื่อผู้รับเหมา / ช่าง
          </span>
          <input
            type="text"
            value={contractorName}
            onChange={(e) => setContractorName(e.target.value)}
            placeholder="เช่น บริษัท ก่อสร้างไทย จำกัด"
            className="mt-1 w-full min-h-[38px] bg-transparent border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none text-sm font-semibold text-slate-900 placeholder:text-slate-400"
          />
        </label>
        <label className="block">
          <span className="text-[9.5px] font-bold tracking-[0.12em] uppercase text-slate-500">
            เลขที่ใบเสนอราคา (ไม่บังคับ)
          </span>
          <input
            type="text"
            value={quoteRefNo}
            onChange={(e) => setQuoteRefNo(e.target.value)}
            placeholder="เช่น QT-2569-014"
            className="mt-1 w-full min-h-[38px] bg-transparent border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none text-sm font-semibold text-slate-900 placeholder:text-slate-400"
          />
        </label>
      </div>

      {/* 12-Division Hairline Input Rows (No Box-in-Box) */}
      <div className="divide-y divide-slate-900/[0.07]">
        {visibleDivisions.map((d) => {
          const benchThb = Math.round(d.benchmarkSatang / 100);
          return (
            <div
              key={d.divisionCode}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-slate-900 truncate">
                  <span className="text-[#FF1A1A] font-extrabold mr-2 tabular-nums">
                    {d.divisionCode}
                  </span>
                  {d.nameTh}
                </div>
                <div className="text-[10.5px] text-slate-500 tabular-nums mt-0.5">
                  ราคากลาง BF-1: ฿{benchThb.toLocaleString('th-TH')}
                  {d.estimateLineCount > 0 ? ` · ประมาณการ ${d.estimateLineCount} บรรทัด` : ''}
                </div>
              </div>

              <div className="w-[130px] sm:w-[155px] shrink-0 flex items-center border-b border-slate-900/20 focus-within:border-[#FF1A1A]">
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
                  className="w-full min-h-[36px] bg-transparent outline-none text-right text-sm font-bold text-slate-900 tabular-nums"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Totals + Submit */}
      <div className="pt-4 mt-1 border-t border-slate-900/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-[9.5px] font-bold tracking-[0.12em] uppercase text-slate-500">
            รวมที่กรอก / ต้นทุนตรง BF-1
          </div>
          <div className="text-sm font-black tabular-nums text-slate-900">
            ฿{Math.round(liveTotalThb).toLocaleString('th-TH')}{' '}
            <span className="text-slate-400 font-medium">
              / ฿{Math.round(benchmarkTotalThb).toLocaleString('th-TH')}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[40px] px-5 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.97] disabled:opacity-60"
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
