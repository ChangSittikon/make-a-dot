'use client';

import React, { useRef, useState } from 'react';
import { Upload, AlertTriangle, CheckCircle2, FileJson } from 'lucide-react';

export interface BoqDocListItem {
  id: string;
  projectId: string | null;
  projectCode: string;
  projectName: string;
  tpsoProvinceName: string;
  pricePeriod: string;
  usableAreaSqm: number;
  materialTotalSatang: number;
  laborTotalSatang: number;
  directCostSatang: number;
  netTotalWithVatSatang: number;
  approvalStatus: string;
  sourceSha256: string;
  lineCount: number;
  quoteCount: number;
}

interface BoqImportCardProps {
  documents: BoqDocListItem[];
  activeId: string | null;
  coveragePct?: number | null;
  warnings?: string[];
  onSelect: (id: string) => void;
  onImported: (newDocId: string) => void;
}

const fmtThb = (satang: number) =>
  (satang / 100).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function BoqImportCard({
  documents,
  activeId,
  coveragePct,
  warnings = [],
  onSelect,
  onImported,
}: BoqImportCardProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const activeDoc = documents.find((d) => d.id === activeId) ?? documents[0] ?? null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMsg(null);
    try {
      const rawJson = await file.text();
      const res = await fetch('/api/boq/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawJson }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setMsg({ kind: 'err', text: data?.error || 'นำเข้าไม่สำเร็จ กรุณาตรวจรูปแบบ bf1-priced/v1.0' });
      } else {
        setMsg({
          kind: 'ok',
          text: `นำเข้า ${data.document.projectCode} (${data.lineCount} รายการ) สำเร็จ`,
        });
        onImported(data.document.id);
      }
    } catch {
      setMsg({ kind: 'err', text: 'อ่านไฟล์ JSON ไม่ได้ กรุณาเลือกไฟล์ priced.bf1.json' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const perSqm =
    activeDoc && activeDoc.usableAreaSqm > 0
      ? Math.round(activeDoc.netTotalWithVatSatang / 100 / activeDoc.usableAreaSqm)
      : null;

  return (
    <section
      aria-label="นำเข้าและสรุปงบกลาง BF-1"
      className="rounded-[22px] bg-white border border-slate-900/10 p-5 text-slate-900"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-900/[0.07]">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span>BF-1 BENCHMARK</span>
            <span className="text-[#FF1A1A] font-black">01</span>
          </div>
          <h2 className="mt-1 text-base font-black tracking-tight text-slate-900">
            งบกลางมาตรฐานบ้านหลังนี้เท่าไหร่
          </h2>
          {activeDoc && (
            <p className="mt-1 text-xs text-slate-600 truncate">
              {activeDoc.projectName} · {activeDoc.tpsoProvinceName} ({activeDoc.pricePeriod})
            </p>
          )}
        </div>

        {activeDoc && (
          <div className="sm:text-right shrink-0">
            <div className="text-[9.5px] font-bold tracking-[0.14em] uppercase text-slate-500">
              รวม Factor F + VAT 7%
            </div>
            <div className="mt-1 text-[34px] sm:text-[40px] font-black leading-[0.86] tracking-[-0.04em] text-[#FF1A1A] tabular-nums">
              ฿{fmtThb(activeDoc.netTotalWithVatSatang)}
            </div>
            {perSqm !== null && (
              <div className="mt-1 text-[11px] font-semibold text-slate-600 tabular-nums">
                เฉลี่ย ฿{perSqm.toLocaleString('th-TH')}/ตร.ม. ({activeDoc.usableAreaSqm} ตร.ม.)
              </div>
            )}
          </div>
        )}
      </div>

      {activeDoc && (
        <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] py-3 border-b border-slate-900/[0.07] text-center sm:text-left">
          <div className="pr-3">
            <div className="text-[9px] font-bold tracking-[0.12em] uppercase text-slate-500">
              ค่าวัสดุ
            </div>
            <div className="mt-1 text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
              ฿{Math.round(activeDoc.materialTotalSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[9px] font-bold tracking-[0.12em] uppercase text-slate-500">
              ค่าแรง
            </div>
            <div className="mt-1 text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
              ฿{Math.round(activeDoc.laborTotalSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[9px] font-bold tracking-[0.12em] uppercase text-slate-500">
              ต้นทุนตรง
            </div>
            <div className="mt-1 text-sm sm:text-base font-extrabold text-slate-900 tabular-nums">
              ฿{Math.round(activeDoc.directCostSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
        </div>
      )}

      {/* Warnings & Document Picker */}
      <div className="pt-3.5 flex flex-col gap-3">
        {activeDoc && activeDoc.approvalStatus !== 'certified' && (
          <div className="flex items-start gap-2 text-[11px] text-[#D97706] font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            <span>
              อ้างอิงเบื้องต้น (รอผู้รับรอง)
              {typeof coveragePct === 'number' && coveragePct < 50
                ? ` · ราคาจังหวัดจริง สนค. ${coveragePct.toFixed(1)}% (<50%)`
                : ''}
              {warnings.length > 0 ? ` · คำเตือน ${warnings.length} ข้อ` : ''}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <FileJson className="w-4 h-4 text-[#0284C7] shrink-0" />
            {documents.length > 0 ? (
              <select
                value={activeDoc?.id || ''}
                onChange={(e) => onSelect(e.target.value)}
                aria-label="เลือกเอกสาร BOQ"
                className="min-h-[38px] max-w-full flex-1 bg-transparent border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none text-xs font-semibold text-slate-900 pr-2"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.projectCode} ({d.lineCount} รายการ · ฿{Math.round(d.directCostSatang / 100).toLocaleString('th-TH')})
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-xs text-slate-500">ยังไม่มีไฟล์ BOQ ในระบบ</span>
            )}
          </div>

          <div>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="min-h-[38px] px-4 rounded-full border border-slate-900/20 bg-white text-xs font-bold text-slate-900 hover:border-[#FF1A1A] hover:text-[#FF1A1A] transition inline-flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'กำลังนำเข้า...' : 'นำเข้า priced.bf1.json'}</span>
            </button>
          </div>
        </div>

        {msg && (
          <div
            className={`text-[11px] font-semibold flex items-center gap-1.5 ${
              msg.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'
            }`}
          >
            {msg.kind === 'ok' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
            <span>{msg.text}</span>
          </div>
        )}
      </div>
    </section>
  );
}
