'use client';

import React, { useMemo, useState } from 'react';
import { Check, Star } from 'lucide-react';
import { DIVISION_NAME_MAP } from '@/lib/boq/types';
import type { SavedQuote } from './QuoteVerdictPanel';

interface QuoteComparisonMatrixProps {
  boqDocumentId: string;
  quotes: SavedQuote[];
  onUpdated: () => void;
}

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  AWARDED: { label: 'เลือกเจ้านี้', cls: 'text-[#059669] font-black' },
  SHORTLISTED: { label: 'เข้ารอบ', cls: 'text-[#0284C7] font-bold' },
  COMPARED: { label: 'เทียบแล้ว', cls: 'text-slate-500 font-semibold' },
  DRAFT: { label: 'ฉบับร่าง', cls: 'text-slate-400 font-medium' },
};

export default function QuoteComparisonMatrix({
  boqDocumentId,
  quotes,
  onUpdated,
}: QuoteComparisonMatrixProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const divisionRows = useMemo(() => {
    const map = new Map<
      string,
      { code: string; nameTh: string; benchmarkSatang: number; byQuote: Record<string, { amount: number; flag: string }> }
    >();
    for (const q of quotes) {
      for (const line of q.lines) {
        if (!map.has(line.divisionCode)) {
          map.set(line.divisionCode, {
            code: line.divisionCode,
            nameTh: DIVISION_NAME_MAP[line.divisionCode] || line.quotedLabel || line.divisionCode,
            benchmarkSatang: line.benchmarkAmountSatang,
            byQuote: {},
          });
        }
        const row = map.get(line.divisionCode)!;
        row.byQuote[q.id] = { amount: line.quotedAmountSatang, flag: line.flag };
        if (line.benchmarkAmountSatang > row.benchmarkSatang) {
          row.benchmarkSatang = line.benchmarkAmountSatang;
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [quotes]);

  const setStatus = async (quoteId: string, status: 'SHORTLISTED' | 'AWARDED') => {
    setBusyId(quoteId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/boq/${boqDocumentId}/quotes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quoteId, status }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setFeedback({ kind: 'err', text: data?.error || 'อัปเดตสถานะไม่สำเร็จ' });
      } else {
        setFeedback({
          kind: 'ok',
          text: status === 'AWARDED' ? 'บันทึกผู้รับเหมาที่เลือกแล้ว' : 'บันทึกเข้ารอบเปรียบเทียบแล้ว',
        });
        onUpdated();
      }
    } catch {
      setFeedback({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setBusyId(null);
    }
  };

  if (quotes.length < 2) {
    if (quotes.length === 1) {
      return (
        <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]">
          <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
            <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">03B</span>
            เทียบหลายเจ้า
          </div>
          <p className="mt-1 text-xs text-slate-600">
            กรอกใบเสนอราคาเพิ่มอีกอย่างน้อย 1 เจ้า เพื่อเปิดตารางเทียบราคาเคียงกันทุกหมวด
          </p>
        </section>
      );
    }
    return null;
  }

  return (
    <section
      aria-label="ตารางเทียบใบเสนอราคาหลายเจ้า"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="pb-3 border-b border-slate-900/[0.07]">
        <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
          <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">03B</span>
          เทียบผู้รับเหมา ({quotes.length} เจ้า)
        </div>
        <h2 className="mt-0.5 text-[15px] font-black tracking-tight text-[#0F172A]">
          เจ้าไหนถูกหรือแพงกว่าในแต่ละหมวด
        </h2>
        <p className="mt-0.5 text-[11px] text-slate-500">
          เลื่อนซ้าย-ขวาในตารางเพื่อดูครบทุกเจ้า · สีเขียวคือยอดต่ำสุดของหมวดนั้น
        </p>
      </div>

      {/* Strictly contained horizontal scroll wrapper inside 430px card */}
      <div className="overflow-x-auto -mx-1 px-1 pt-2 pb-1 scrollable-content">
        <table className="w-max min-w-full text-[11px] border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-slate-900/15 text-left">
              <th className="py-2 pr-2.5 font-bold text-slate-500 sticky left-0 bg-white z-10 min-w-[112px]">
                หมวดงาน
              </th>
              <th className="py-2 px-2 font-bold text-slate-500 text-right min-w-[78px]">
                ราคากลาง
              </th>
              {quotes.map((q) => {
                const st = STATUS_BADGE[q.status || 'COMPARED'] ?? STATUS_BADGE.COMPARED;
                return (
                  <th key={q.id} className="py-2 px-2 text-right min-w-[104px] align-top">
                    <div className="font-black text-[#0F172A] truncate max-w-[104px]" title={q.contractorName}>
                      {q.contractorName}
                    </div>
                    <div className={`text-[10px] ${st.cls}`}>{st.label}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-900/[0.07]">
            {divisionRows.map((row) => {
              const validAmounts = quotes
                .map((q) => row.byQuote[q.id]?.amount || 0)
                .filter((amt) => amt > 0);
              const lowest = validAmounts.length > 0 ? Math.min(...validAmounts) : 0;

              return (
                <tr key={row.code}>
                  <td className="py-2 pr-2.5 sticky left-0 bg-white z-10 align-top">
                    <div className="font-semibold text-[#0F172A] leading-tight">
                      <span className="text-[#FF1A1A] font-bold mr-1">{row.code}</span>
                      <span className="line-clamp-2">{row.nameTh}</span>
                    </div>
                  </td>
                  <td className="py-2 px-2 text-right text-slate-500 align-top">
                    ฿{Math.round(row.benchmarkSatang / 100).toLocaleString('th-TH')}
                  </td>
                  {quotes.map((q) => {
                    const cell = row.byQuote[q.id];
                    const amt = cell?.amount || 0;
                    const isLowest = amt > 0 && amt === lowest && validAmounts.length >= 2;
                    const isHigh = cell?.flag === 'HIGH';
                    const isMissing = !cell || cell.flag === 'MISSING' || amt === 0;
                    const cls = isMissing
                      ? 'text-[#D97706] font-semibold'
                      : isHigh
                      ? 'text-[#FF1A1A] font-bold'
                      : isLowest
                      ? 'text-[#059669] font-black'
                      : 'text-[#0F172A] font-medium';
                    return (
                      <td key={q.id} className={`py-2 px-2 text-right align-top ${cls}`}>
                        {isMissing ? 'ไม่เสนอ' : `฿${Math.round(amt / 100).toLocaleString('th-TH')}`}
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            <tr className="border-t-2 border-slate-900/15 font-black bg-slate-50/70">
              <td className="py-2.5 pr-2.5 sticky left-0 bg-slate-50/90 z-10 text-[#0F172A]">
                รวมสุทธิ
              </td>
              <td className="py-2.5 px-2 text-right text-slate-500">—</td>
              {quotes.map((q) => (
                <td key={q.id} className="py-2.5 px-2 text-right text-[#0F172A]">
                  <div>฿{Math.round(q.totalQuotedSatang / 100).toLocaleString('th-TH')}</div>
                  <div className={`text-[10px] ${q.variancePct > 10 ? 'text-[#FF1A1A]' : q.variancePct < -15 ? 'text-[#D97706]' : 'text-[#059669]'}`}>
                    {q.variancePct > 0 ? '+' : ''}{q.variancePct.toFixed(1)}%
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Action row to shortlist / award */}
      <div className="pt-3 mt-1 border-t border-slate-900/[0.07] space-y-2">
        {quotes.map((q) => (
          <div key={q.id} className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#0F172A] truncate min-w-0 flex-1">
              {q.contractorName}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={busyId === q.id || q.status === 'SHORTLISTED'}
                onClick={() => setStatus(q.id, 'SHORTLISTED')}
                className="min-h-[36px] px-2.5 rounded-full border border-slate-900/15 text-[11px] font-bold text-slate-700 hover:border-[#0284C7] hover:text-[#0284C7] inline-flex items-center gap-1 disabled:opacity-50"
              >
                <Star className="w-3 h-3" />
                <span>เข้ารอบ</span>
              </button>
              <button
                type="button"
                disabled={busyId === q.id || q.status === 'AWARDED'}
                onClick={() => setStatus(q.id, 'AWARDED')}
                className={`min-h-[36px] px-2.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                  q.status === 'AWARDED'
                    ? 'bg-[#059669] text-white'
                    : 'border border-slate-900 text-[#0F172A] hover:border-[#FF1A1A] hover:text-[#FF1A1A]'
                } disabled:opacity-60`}
              >
                <Check className="w-3 h-3" />
                <span>{q.status === 'AWARDED' ? 'เลือกแล้ว' : 'เลือกเจ้านี้'}</span>
              </button>
            </div>
          </div>
        ))}
        {feedback && (
          <p className={`text-xs font-semibold ${feedback.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'}`}>
            {feedback.text}
          </p>
        )}
      </div>
    </section>
  );
}
