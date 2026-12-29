'use client';

import React, { useRef, useState } from 'react';
import { Upload, AlertTriangle, CheckCircle2, FileJson, ChevronDown } from 'lucide-react';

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
  const [showDetails, setShowDetails] = useState(false);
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
        setMsg({ kind: 'err', text: data?.error || 'นำเข้าไฟล์ไม่สำเร็จ กรุณาตรวจรูปแบบไฟล์' });
      } else {
        setMsg({
          kind: 'ok',
          text: `นำเข้า ${data.document.projectCode} (${data.lineCount} รายการ) สำเร็จ`,
        });
        onImported(data.document.id);
      }
    } catch {
      setMsg({ kind: 'err', text: 'อ่านไฟล์ไม่สำเร็จ กรุณาเลือกไฟล์งบกลาง (.json)' });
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
      aria-label="นำเข้าและสรุปงบกลาง"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A]"
    >
      <div className="space-y-3 pb-3.5 border-b border-slate-900/[0.07]">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-slate-500">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#059669]" />
            <span>งบกลางอ้างอิง</span>
            <span className="text-[#FF1A1A] font-black tabular-nums">01</span>
          </div>
          {activeDoc && activeDoc.approvalStatus !== 'certified' && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D97706] shrink-0">
              <AlertTriangle className="w-3 h-3" />
              <span>ราคาเบื้องต้น</span>
            </span>
          )}
        </div>

        <div>
          <h2 className="text-[15px] font-black tracking-tight text-[#0F172A]">
            งบกลางบ้านหลังนี้เท่าไหร่
          </h2>
          {activeDoc && (
            <p className="mt-0.5 text-xs text-slate-500 break-words">
              {activeDoc.projectName} · {activeDoc.tpsoProvinceName}
            </p>
          )}
        </div>

        {activeDoc && (
          <div className="pt-1">
            <div className="text-[10px] font-bold tracking-[0.1em] text-slate-500">
              ราคารวมค่าดำเนินการและภาษี
            </div>
            <div className="mt-1 text-[34px] font-black leading-[0.9] tracking-[-0.04em] text-[#FF1A1A] tabular-nums break-words">
              ฿{fmtThb(activeDoc.netTotalWithVatSatang)}
            </div>
            {perSqm !== null && (
              <div className="mt-1.5 text-[11px] font-semibold text-slate-600 tabular-nums">
                เฉลี่ย ฿{perSqm.toLocaleString('th-TH')}/ตร.ม. ({activeDoc.usableAreaSqm} ตร.ม.)
              </div>
            )}
          </div>
        )}
      </div>

      {activeDoc && (
        <div className="grid grid-cols-3 divide-x divide-slate-900/[0.07] py-3 border-b border-slate-900/[0.07] text-center">
          <div className="px-1.5 min-w-0">
            <div className="text-[10px] font-bold text-slate-500">ค่าของ</div>
            <div className="mt-0.5 text-xs font-extrabold text-[#0F172A] tabular-nums truncate">
              ฿{Math.round(activeDoc.materialTotalSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
          <div className="px-1.5 min-w-0">
            <div className="text-[10px] font-bold text-slate-500">ค่าแรง</div>
            <div className="mt-0.5 text-xs font-extrabold text-[#0F172A] tabular-nums truncate">
              ฿{Math.round(activeDoc.laborTotalSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
          <div className="px-1.5 min-w-0">
            <div className="text-[10px] font-bold text-slate-500">รวมต้นทุนตรง</div>
            <div className="mt-0.5 text-xs font-extrabold text-[#0F172A] tabular-nums truncate">
              ฿{Math.round(activeDoc.directCostSatang / 100).toLocaleString('th-TH')}
            </div>
          </div>
        </div>
      )}

      <div className="pt-3 space-y-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <FileJson className="w-4 h-4 text-[#0284C7] shrink-0" />
          {documents.length > 0 ? (
            <select
              value={activeDoc?.id || ''}
              onChange={(e) => onSelect(e.target.value)}
              aria-label="เลือกเอกสารงบกลาง"
              className="min-h-[40px] w-full min-w-0 flex-1 bg-transparent border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none text-xs font-semibold text-[#0F172A] pr-2"
            >
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.projectName} ({d.lineCount} รายการ)
                </option>
              ))}
            </select>
          ) : (
            <span className="text-xs text-slate-500">ยังไม่มีไฟล์งบกลางในระบบ</span>
          )}
        </div>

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
          className="w-full min-h-[40px] px-4 rounded-full border border-slate-900/20 bg-white text-xs font-bold text-[#0F172A] hover:border-[#FF1A1A] hover:text-[#FF1A1A] transition inline-flex items-center justify-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'กำลังนำเข้า...' : 'นำเข้าไฟล์งบกลาง (.json)'}</span>
        </button>

        {msg && (
          <div
            className={`text-[11px] font-semibold flex items-start gap-1.5 ${
              msg.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'
            }`}
          >
            {msg.kind === 'ok' ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
            )}
            <span className="break-words">{msg.text}</span>
          </div>
        )}

        {activeDoc && (
          <div className="pt-1 border-t border-slate-900/[0.07]">
            <button
              type="button"
              aria-expanded={showDetails}
              onClick={() => setShowDetails((prev) => !prev)}
              className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700 hover:text-[#0F172A]"
            >
              <span>ดูรายละเอียดไฟล์และคำเตือน</span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 transition-transform ${
                  showDetails ? 'rotate-180 text-[#FF1A1A]' : ''
                }`}
              />
            </button>

            {showDetails && (
              <div className="pt-2 pb-1 space-y-2 text-[11px] text-slate-600 border-t border-slate-900/[0.06]">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">รหัสเอกสาร</span>
                  <span className="font-mono font-semibold text-[#0F172A] break-all text-right">
                    {activeDoc.projectCode}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">งวดราคา / รายการ</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums text-right">
                    {activeDoc.pricePeriod} · {activeDoc.lineCount} รายการ
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">ใบเสนอราคาที่เทียบแล้ว</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums">
                    {activeDoc.quoteCount} ฉบับ
                  </span>
                </div>
                {typeof coveragePct === 'number' && (
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">ราคาจังหวัดจริง สนค.</span>
                    <span
                      className={`font-bold tabular-nums ${
                        coveragePct < 50 ? 'text-[#D97706]' : 'text-[#059669]'
                      }`}
                    >
                      {coveragePct.toFixed(1)}%{coveragePct < 50 ? ' (ต่ำกว่า 50%)' : ''}
                    </span>
                  </div>
                )}
                <div className="pt-1 text-[10.5px] leading-relaxed text-slate-500">
                  ยอดรวมด้านบนคำนวณต้นทุนตรงรวมค่าดำเนินการและภาษี ส่วนรูปแบบไฟล์รองรับคือ{' '}
                  <span className="font-mono">bf1-priced/v1.1</span> และ <span className="font-mono">v1.0</span> (<span className="font-mono">priced.bf1.json</span>)
                </div>
                {activeDoc.sourceSha256 && (
                  <div className="text-[10px] font-mono text-slate-400 break-all">
                    SHA-256: {activeDoc.sourceSha256}
                  </div>
                )}
                {warnings.length > 0 && (
                  <div className="pt-2 border-t border-slate-900/[0.06] space-y-1">
                    <div className="font-bold text-[#D97706]">คำเตือน ({warnings.length} ข้อ)</div>
                    <ul className="space-y-1 list-disc pl-4">
                      {warnings.map((w, idx) => (
                        <li key={idx} className="break-words">{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
