'use client';

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DIVISION_NAME_MAP, type QuoteLineFlag } from '@/lib/boq/types';

export interface SavedQuoteLine {
  id: string;
  divisionCode: string;
  quotedLabel: string;
  quotedAmountSatang: number;
  benchmarkAmountSatang: number;
  varianceSatang: number;
  flag: string;
}

export interface SavedQuote {
  id: string;
  contractorName: string;
  quoteRefNo: string | null;
  totalQuotedSatang: number;
  status?: string;
  variancePct: number;
  missingCoreCount: number;
  verdictSummary: string | null;
  createdAt: string;
  lines: SavedQuoteLine[];
}

interface QuoteVerdictPanelProps {
  quotes: SavedQuote[];
  activeQuoteId: string | null;
  onSelectQuote: (id: string) => void;
}

const FLAG_META: Record<QuoteLineFlag, { label: string; cls: string }> = {
  OK: { label: 'ปกติ', cls: 'text-[#059669]' },
  HIGH: { label: 'สูงกว่าปกติ', cls: 'text-[#FF1A1A]' },
  LOW: { label: 'ต่ำผิดสังเกต', cls: 'text-[#D97706]' },
  MISSING: { label: 'ขาดหมวด', cls: 'text-[#D97706]' },
  EXTRA: { label: 'หมวดเพิ่ม', cls: 'text-[#0284C7]' },
};

export default function QuoteVerdictPanel({
  quotes,
  activeQuoteId,
  onSelectQuote,
}: QuoteVerdictPanelProps) {
  const [showCriteria, setShowCriteria] = useState(false);

  if (!quotes.length) {
    return (
      <section
        aria-label="รอผลตรวจใบเสนอราคาช่าง"
        className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
      >
        <div className="text-[10px] font-bold tracking-[0.14em] text-slate-500">
          <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">03</span>
          ผลตรวจราคา
        </div>
        <h2 className="mt-1 text-[15px] font-black tracking-tight text-[#0F172A]">
          รอผลตรวจใบเสนอราคาช่าง
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          กรอกราคาด้านบนแล้วกดตรวจ เพื่อดูหมวดที่แพง ถูก หรือขาดตก
        </p>
      </section>
    );
  }

  const active = quotes.find((q) => q.id === activeQuoteId) ?? quotes[0];

  let verdictLabel = 'ผลการตรวจเทียบ';
  let verdictDetail = '';
  let verdictCode = 'FAIR';
  try {
    const parsed = active.verdictSummary ? JSON.parse(active.verdictSummary) : null;
    if (parsed) {
      verdictLabel = parsed.verdictLabel || verdictLabel;
      verdictDetail = parsed.verdictDetail || '';
      verdictCode = parsed.verdictCode || 'FAIR';
    }
  } catch {
    // ignore malformed json
  }

  const metricColor =
    verdictCode === 'OVERPRICED'
      ? 'text-[#FF1A1A]'
      : verdictCode === 'INCOMPLETE' || verdictCode === 'SUSPICIOUSLY_LOW'
      ? 'text-[#D97706]'
      : 'text-[#059669]';

  const sign = active.variancePct > 0 ? '+' : '';

  return (
    <section
      aria-label="ผลตรวจใบเสนอราคาช่าง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="space-y-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div>
          <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500 truncate">
            <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">03</span>
            ผลตรวจ · {active.contractorName}
          </div>
          <h2 className="mt-1 text-[15px] font-black tracking-tight text-[#0F172A]">
            {verdictLabel}
          </h2>
          {verdictDetail && (
            <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">{verdictDetail}</p>
          )}
        </div>

        <div>
          <div className="text-[10px] font-bold text-slate-500">ต่างจากราคากลาง</div>
          <div className={`mt-1 text-[34px] font-black leading-[0.88] tracking-[-0.04em] tabular-nums ${metricColor}`}>
            {sign}{active.variancePct.toFixed(1)}%
          </div>
          <div className="mt-1 text-[11px] font-semibold text-slate-600 tabular-nums">
            เสนอรวม ฿{Math.round(active.totalQuotedSatang / 100).toLocaleString('th-TH')}
          </div>
        </div>
      </div>

      {quotes.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-2 border-b border-slate-900/[0.07] scrollable-content">
          {quotes.map((q) => {
            const isSel = q.id === active.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuote(q.id)}
                className={`min-h-[36px] pb-1 whitespace-nowrap text-xs border-b-2 transition-colors ${
                  isSel
                    ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                    : 'border-transparent font-medium text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                {q.contractorName} ({q.variancePct > 0 ? '+' : ''}{q.variancePct.toFixed(1)}%)
              </button>
            );
          })}
        </div>
      )}

      <div className="divide-y divide-slate-900/[0.07] text-xs">
        {active.lines.map((line) => {
          const meta = FLAG_META[(line.flag as QuoteLineFlag) || 'OK'] ?? FLAG_META.OK;
          const rawDiff = Math.round(line.varianceSatang / 100);
          const diffThb = Object.is(rawDiff, -0) || rawDiff === 0 ? 0 : rawDiff;
          const diffLabel =
            diffThb > 0
              ? `+฿${diffThb.toLocaleString('th-TH')}`
              : diffThb < 0
              ? `-฿${Math.abs(diffThb).toLocaleString('th-TH')}`
              : '฿0';
          return (
            <div key={line.id} className="py-2.5 flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[#0F172A] leading-snug break-words">
                  <span className="text-[#FF1A1A] font-bold mr-1.5 tabular-nums">
                    {line.divisionCode}
                  </span>
                  {line.quotedLabel || DIVISION_NAME_MAP[line.divisionCode]}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                  เสนอ ฿{Math.round(line.quotedAmountSatang / 100).toLocaleString('th-TH')} · กลาง ฿
                  {Math.round(line.benchmarkAmountSatang / 100).toLocaleString('th-TH')}
                </div>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <div className={`text-[11px] font-extrabold ${meta.cls}`}>{meta.label}</div>
                <div className="text-[11px] font-semibold text-slate-600">{diffLabel}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-1 border-t border-slate-900/[0.07]">
        <button
          type="button"
          aria-expanded={showCriteria}
          onClick={() => setShowCriteria((prev) => !prev)}
          className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700 hover:text-[#0F172A]"
        >
          <span>ดูเกณฑ์การเทียบราคาและข้อมูลเอกสาร</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${
              showCriteria ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>
        {showCriteria && (
          <div className="pt-2 pb-1 space-y-1.5 text-[11px] text-slate-600 border-t border-slate-900/[0.06]">
            {active.quoteRefNo && (
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">เลขที่ใบเสนอราคา</span>
                <span className="font-mono font-semibold text-[#0F172A] break-all">
                  {active.quoteRefNo}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">หมวดหลักที่ขาด</span>
              <span className="font-semibold text-[#0F172A] tabular-nums">
                {active.missingCoreCount} หมวด
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">วันที่บันทึก</span>
              <span className="font-semibold text-[#0F172A]">
                {new Date(active.createdAt).toLocaleString('th-TH')}
              </span>
            </div>
            <p className="pt-1 text-[10.5px] leading-relaxed text-slate-500">
              เกณฑ์แจ้งเตือน: สูงกว่าปกติคือเกินราคากลางมากกว่า +10% และต่ำผิดสังเกตคือต่ำกว่า -15% ควรตรวจรายการของและขอบเขตงานก่อนเซ็นสัญญา
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
