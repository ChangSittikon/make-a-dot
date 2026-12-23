'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import BoqImportCard, { type BoqDocListItem } from '@/components/boq/BoqImportCard';
import QuoteInputTable from '@/components/boq/QuoteInputTable';
import QuoteVerdictPanel, { type SavedQuote } from '@/components/boq/QuoteVerdictPanel';
import BoqMilestoneBridge from '@/components/boq/BoqMilestoneBridge';
import type { DivisionBenchmark } from '@/lib/boq/types';

interface ActiveBoqDetail {
  id: string;
  projectId: string | null;
  directCostSatang: number;
  netTotalWithVatSatang: number;
  coveragePct: number | null;
  warnings: string[];
  quotes: SavedQuote[];
  project?: {
    id: string;
    escrow?: { id: string } | null;
  } | null;
}

export default function BoqCheckerPage() {
  const [documents, setDocuments] = useState<BoqDocListItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ActiveBoqDetail | null>(null);
  const [divisions, setDivisions] = useState<DivisionBenchmark[]>([]);
  const [activeQuoteId, setActiveQuoteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadList = useCallback(async (preferId?: string) => {
    const res = await fetch('/api/boq/import', { cache: 'no-store' });
    const data = await res.json();
    if (data?.success && Array.isArray(data.documents)) {
      setDocuments(data.documents);
      const nextId = preferId ?? (data.documents[0]?.id || null);
      setActiveId((prev) => (preferId ? preferId : prev || nextId));
    }
  }, []);

  const loadDetail = useCallback(async (id: string) => {
    const res = await fetch(`/api/boq/${id}`, { cache: 'no-store' });
    const data = await res.json();
    if (data?.success && data.document) {
      setDetail(data.document);
      setDivisions(data.byDivision || []);
      const firstQuote = data.document.quotes?.[0]?.id || null;
      setActiveQuoteId((prev) =>
        data.document.quotes?.some((q: SavedQuote) => q.id === prev) ? prev : firstQuote
      );
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await loadList();
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [loadList]);

  useEffect(() => {
    if (!activeId) return;
    let alive = true;
    fetch(`/api/boq/${activeId}`, { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!alive || !data?.success || !data.document) return;
        setDetail(data.document);
        setDivisions(data.byDivision || []);
        const firstQuote = data.document.quotes?.[0]?.id || null;
        setActiveQuoteId((prev) =>
          data.document.quotes?.some((q: SavedQuote) => q.id === prev) ? prev : firstQuote
        );
      })
      .catch(() => {
        // keep current detail on transient fetch failure
      });
    return () => {
      alive = false;
    };
  }, [activeId]);

  const handleImported = async (newId: string) => {
    await loadList(newId);
    await loadDetail(newId);
  };

  const handleCompared = async (payload: { quote: unknown }) => {
    if (!activeId) return;
    const newQ = payload.quote as SavedQuote | undefined;
    await loadDetail(activeId);
    await loadList(activeId);
    if (newQ?.id) setActiveQuoteId(newQ.id);
  };

  const handleCommitted = async () => {
    if (!activeId) return;
    await loadDetail(activeId);
    await loadList(activeId);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFB] text-slate-900 font-prompt">
      <div className="mx-auto w-full max-w-3xl px-4 py-5 sm:py-8 space-y-4 pb-16">
        <header className="flex items-center justify-between gap-3 pb-3 border-b border-slate-900/10">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/wallet"
              aria-label="กลับหน้ากระเป๋าเงิน"
              className="w-9 h-9 rounded-full border border-slate-900/10 bg-white flex items-center justify-center text-slate-700 hover:border-[#FF1A1A] hover:text-[#FF1A1A] shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
                MAKE A DOT · BF-1 QUOTE CHECKER
              </div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 truncate">
                เช็กใบเสนอราคาช่างใน 3 นาที
              </h1>
            </div>
          </div>
          <Link
            href="/board"
            className="min-h-[36px] px-3 rounded-full border border-slate-900/10 bg-white text-xs font-bold text-slate-700 hover:border-slate-900/30 inline-flex items-center shrink-0"
          >
            บอร์ดงาน
          </Link>
        </header>

        {loading ? (
          <div className="rounded-[22px] bg-white border border-slate-900/10 p-8 text-center text-sm text-slate-500">
            กำลังโหลดข้อมูล BOQ...
          </div>
        ) : (
          <>
            <BoqImportCard
              documents={documents}
              activeId={activeId}
              coveragePct={detail?.coveragePct}
              warnings={detail?.warnings}
              onSelect={(id) => setActiveId(id)}
              onImported={handleImported}
            />

            {detail && (
              <>
                <QuoteInputTable
                  boqDocumentId={detail.id}
                  divisions={divisions}
                  onCompared={handleCompared}
                />

                <QuoteVerdictPanel
                  quotes={detail.quotes || []}
                  activeQuoteId={activeQuoteId}
                  onSelectQuote={setActiveQuoteId}
                />

                <BoqMilestoneBridge
                  boqDocumentId={detail.id}
                  divisions={divisions}
                  directCostSatang={detail.directCostSatang}
                  netTotalWithVatSatang={detail.netTotalWithVatSatang}
                  existingProjectId={detail.projectId}
                  hasExistingEscrow={Boolean(detail.project?.escrow)}
                  onCommitted={handleCommitted}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
