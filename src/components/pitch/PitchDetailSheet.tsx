'use client';

import React from 'react';
import Link from 'next/link';
import { X, ArrowUpRight, Check } from 'lucide-react';
import { DetailSheetItem } from './types';

interface PitchDetailSheetProps {
  item: DetailSheetItem | null;
  onClose: () => void;
}

export function PitchDetailSheet({ item, onClose }: PitchDetailSheetProps) {
  if (!item) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-fadeIn"
      />
      <aside className="relative z-10 bg-white border-t-2 border-brand-red rounded-t-[26px] max-h-[82%] flex flex-col shadow-[0_-16px_48px_rgba(15,23,42,0.12)] animate-slide-up">
        <div className="px-5 pt-3 pb-3 border-b border-slate-200 shrink-0">
          <div className="w-9 h-1 rounded-full bg-slate-300 mx-auto mb-3" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase text-brand-red">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
                <span>{item.tag}</span>
              </div>
              <h2 className="text-[15px] font-bold text-slate-950 leading-snug mt-0.5">
                {item.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างรายละเอียด"
              className="w-8 h-8 rounded-full border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto scrollable-content space-y-4">
          <p className="text-xs text-slate-700 leading-relaxed">{item.summary}</p>

          {item.metrics && item.metrics.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {item.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5"
                >
                  <div className="text-[10px] text-slate-500 font-medium">{m.label}</div>
                  <div
                    className={`text-sm font-bold tabular-nums mt-0.5 ${
                      m.accent ? 'text-brand-red' : 'text-slate-950'
                    }`}
                  >
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {item.bullets.map((b, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-white px-3 py-2.5"
              >
                <span className="w-4 h-4 rounded-full bg-red-50 border border-red-200 text-brand-red flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5" strokeWidth={2.8} />
                </span>
                <span className="text-[11.5px] text-slate-800 leading-relaxed">{b}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0">
          <Link
            href={`/docs?doc=${item.docSlug}`}
            className="flex-1 py-2.5 px-4 rounded-xl bg-brand-red hover:bg-red-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-[0_6px_18px_rgba(255,26,26,0.22)]"
          >
            <span>{item.docLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-white" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
