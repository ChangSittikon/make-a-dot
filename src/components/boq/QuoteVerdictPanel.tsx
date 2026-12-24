'use client';

import React from 'react';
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
  HIGH: { label: 'สูงเกิน +10%', cls: 'text-[#FF1A1A]' },
  LOW: { label: 'ต่ำเกิน -15%', cls: 'text-[#D97706]' },
  MISSING: { label: 'ขาดหมวด', cls: 'text-[#D97706]' },
  EXTRA: { label: 'หมวดเพิ่ม', cls: 'text-[#0284C7]' },
};

export default function QuoteVerdictPanel({
  quotes,
  activeQuoteId,
  onSelectQuote,
}: QuoteVerdictPanelProps) {
  if (!quotes.length) {
    return (
      <section
        aria-label="รอผลตรวจใบเสนอราคาช่าง"
        className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
      >
        <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
          <span className="text-[#FF1A1A] font-black mr-1.5">03</span>
          VERDICT · WAITING
        </div>
        <h2 className="mt-1 text-base font-black tracking-tight text-slate-900">
          รอผลตรวจใบเสนอราคาช่าง
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          กรอกยอดหมวดงานด้านบนแล้วกด &ldquo;ตรวจใบเสนอราคาทันที&rdquo; เพื่อดูหมวดที่แพง ถูก หรือขาดตก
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
      className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-3.5 border-b border-slate-900/[0.07]">
        <div>
          <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            <span className="text-[#FF1A1A] font-black mr-1.5">03</span>
            VERDICT · {active.contractorName}
            {active.quoteRefNo ? ` (${active.quoteRefNo})` : ''}
          </div>
          <h2 className="mt-1 text-base font-black tracking-tight text-slate-900">
            {verdictLabel}
          </h2>
          {verdictDetail && (
            <p className="mt-1 text-xs text-slate-600">{verdictDetail}</p>
          )}
        </div>

        <div className="sm:text-right shrink-0">
          <div className="text-[9px] font-bold tracking-[0.14em] uppercase text-slate-500">
            ส่วนต่างเทียบต้นทุนตรง
          </div>
          <div className={`mt-1 text-[34px] font-black leading-[0.86] tracking-[-0.04em] tabular-nums ${metricColor}`}>
            {sign}{active.variancePct.toFixed(1)}%
          </div>
          <div className="mt-1 text-[11px] font-semibold text-slate-600 tabular-nums">
            เสนอรวม ฿{Math.round(active.totalQuotedSatang / 100).toLocaleString('th-TH')}
          </div>
        </div>
      </div>

      {quotes.length > 1 && (
        <div className="flex gap-3 overflow-x-auto py-2.5 border-b border-slate-900/[0.07]">
          {quotes.map((q) => {
            const isSel = q.id === active.id;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuote(q.id)}
                className={`min-h-[36px] pb-1.5 whitespace-nowrap text-xs border-b-2 transition-colors ${
                  isSel
                    ? 'border-[#FF1A1A] font-black text-slate-900'
                    : 'border-transparent font-medium text-slate-500 hover:text-slate-900'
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
            <div
              key={line.id}
              className="py-2.5 flex items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-900 truncate">
                  <span className="text-[#FF1A1A] font-bold mr-2 tabular-nums">
                    {line.divisionCode}
                  </span>
                  {DIVISION_NAME_MAP[line.divisionCode] || line.quotedLabel}
                </div>
                <div className="text-[10.5px] text-slate-500 tabular-nums mt-0.5">
                  เสนอ ฿{Math.round(line.quotedAmountSatang / 100).toLocaleString('th-TH')} · กลาง ฿
                  {Math.round(line.benchmarkAmountSatang / 100).toLocaleString('th-TH')}
                </div>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <div className={`text-[11px] font-extrabold ${meta.cls}`}>{meta.label}</div>
                <div className="text-[10.5px] font-semibold text-slate-600">{diffLabel}</div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
