'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Printer, Globe, Check } from 'lucide-react';
import { OFFICIAL_DOCS, OfficialDocSlug, DocLang } from '@/components/docs/officialDocsData';

function OfficialDocsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSlug = (searchParams?.get('doc') as OfficialDocSlug) || 'pitch-deck';
  const activeSlug = OFFICIAL_DOCS.some((d) => d.slug === initialSlug)
    ? initialSlug
    : 'pitch-deck';

  const [lang, setLang] = useState<DocLang>('th');

  const doc = OFFICIAL_DOCS.find((d) => d.slug === activeSlug) || OFFICIAL_DOCS[0];
  const sections = doc.sections[lang];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-950 font-prompt">
      {/* Top Swiss Editorial Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 print:static">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/pitch"
              className="w-8 h-8 rounded-full border border-slate-300 hover:border-slate-950 flex items-center justify-center text-slate-700 transition print:hidden"
              title="กลับหน้าพรีเซนต์"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-brand-red" />
                <span className="text-[11px] font-extrabold tracking-wider uppercase text-slate-950">
                  MAKE A DOT // OFFICIAL DOCUMENTATION
                </span>
              </div>
              <p className="text-[11px] text-slate-500 truncate">
                {lang === 'th'
                  ? 'เอกสารทางการแยกส่วน 5 ชุดสำหรับผู้สนับสนุนทุนและ Director'
                  : '5 Formal Reference Documents for Investors & Industry Directors'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <Link
              href="/boq"
              className="min-h-[36px] px-3 py-1.5 rounded-lg border border-brand-red text-brand-red bg-white hover:bg-brand-red hover:text-white text-[11px] font-bold transition whitespace-nowrap inline-flex items-center"
            >
              {lang === 'th' ? 'ลองเช็กใบเสนอราคา' : 'Try Quote Checker'}
            </Link>
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5" />
              {(['th', 'en'] as DocLang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                    lang === l ? 'bg-slate-950 text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-lg border border-slate-950 bg-white hover:bg-slate-950 hover:text-white text-slate-950 text-[11px] font-bold flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{lang === 'th' ? 'พิมพ์ / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {/* 5-Document Selector Bar */}
        <div className="border-t border-slate-100 bg-white print:hidden">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto scrollable-content">
            {OFFICIAL_DOCS.map((item) => {
              const isAct = item.slug === activeSlug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => router.replace(`/docs?doc=${item.slug}`, { scroll: false })}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition border ${
                    isAct
                      ? 'bg-slate-950 text-white border-slate-950'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <span className={isAct ? 'text-brand-red mr-1.5' : 'text-slate-400 mr-1.5'}>
                    {item.code}
                  </span>
                  <span>{item.slug === 'pitch-deck'
                    ? 'Pitch Deck'
                    : item.slug === 'whitepaper'
                    ? 'Whitepaper'
                    : item.slug === 'director-charter'
                    ? 'Director Charter'
                    : item.slug === 'financial'
                    ? 'Financial Model'
                    : 'Compliance'}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Document Paper Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <article className="bg-white border border-slate-900 rounded-2xl overflow-hidden shadow-xs">
          <div className="p-6 sm:p-8 border-b border-slate-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-bold">
              <span className="text-brand-red tracking-wider uppercase">
                {doc.code} {'//'} {doc.audience[lang]}
              </span>
              <span className="text-slate-500">UPDATED: {doc.updated}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-950 tracking-tight">
              {doc.title[lang]}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">{doc.subtitle[lang]}</p>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {sections.map((sec) => (
              <section key={sec.heading} className="space-y-3 pb-6 border-b border-slate-100 last:border-b-0 last:pb-0">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-950">
                  {sec.heading}
                </h2>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{sec.body}</p>
                <div className="space-y-2 pt-1">
                  {sec.points.map((pt, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5"
                    >
                      <span className="w-4 h-4 rounded-full bg-slate-950 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5" strokeWidth={2.6} />
                      </span>
                      <span className="text-xs text-slate-800 leading-relaxed">{pt}</span>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
    </div>
  );
}

export default function OfficialDocsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center text-xs">Loading...</div>}>
      <OfficialDocsContent />
    </Suspense>
  );
}
