'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronDown, Search } from 'lucide-react';

interface NewProjectStepResultProps {
  showDeepDetail: boolean;
  draftNote: string | null;
  onToggleDeepDetail: () => void;
  onBack: () => void;
  onSaveDraft: () => void;
}

export function NewProjectStepResult({
  showDeepDetail,
  draftNote,
  onToggleDeepDetail,
  onBack,
  onSaveDraft,
}: NewProjectStepResultProps) {
  return (
    <div className="space-y-4 animate-fadeIn">
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
            ผลวิเคราะห์เบื้องต้น
          </span>
          <span className="text-[10px] font-bold text-[#D97706]">ตัวอย่าง</span>
        </div>
        <h2 className="mt-0.5 text-[15px] font-black text-[#0F172A]">
          จุดสำคัญที่ควรหาเพิ่ม
        </h2>
      </div>

      <div className="divide-y divide-slate-900/[0.07] border-y border-slate-900/[0.07]">
        <div className="py-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F172A]">
              <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">01</span>
              ผู้เชี่ยวชาญสายเทคนิค
            </span>
            <span className="text-[10.5px] font-bold text-[#D97706]">ยังขาด</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            ช่วยวางระบบหลังบ้านและการเก็บข้อมูลอย่างปลอดภัย
          </p>
          <Link
            href="/board"
            className="min-h-[36px] inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
          >
            <Search className="w-3.5 h-3.5" />
            <span>ค้นหาทีมร่วมทำที่บอร์ด</span>
          </Link>
        </div>

        <div className="py-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F172A]">
              <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">02</span>
              มุมมองที่ช่วยให้งานเด่นขึ้น
            </span>
            <span className="text-[10.5px] font-bold text-[#059669]">แนะนำเพิ่ม</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            ชวนผู้เชี่ยวชาญพฤติกรรมกลุ่มเป้าหมายมาร่วมออกแบบขั้นตอนใช้งานตั้งแต่แรก
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <button
          type="button"
          aria-expanded={showDeepDetail}
          onClick={onToggleDeepDetail}
          className="w-full min-h-[38px] flex items-center justify-between gap-2 text-xs font-bold text-slate-700 hover:text-[#0F172A]"
        >
          <span>ดูรายละเอียดแนวทางจับคู่และแบ่งหุ้นลงแรง</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 transition-transform ${
              showDeepDetail ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>
        {showDeepDetail && (
          <div className="pt-2 pb-1 space-y-1.5 text-[11px] text-slate-600 border-t border-slate-900/[0.06]">
            <div>
              <span className="font-bold text-[#0F172A]">Missing Dot / Tech Partner: </span>
              ชวนเข้าร่วมแบบแบ่งส่วนแบ่งงาน (Sweat Share) ผ่านหน้าบอร์ดงาน
            </div>
            <div>
              <span className="font-bold text-[#0F172A]">Mystery Dot (Synergy Engine): </span>
              ข้อมูลนี้เป็นตัวอย่างสาธิต ก่อนเปิดใช้งาน AI วิเคราะห์จริงในระบบ
            </div>
            <Link
              href="/ecosystem"
              className="inline-flex items-center min-h-[36px] font-bold text-[#0284C7] hover:underline"
            >
              เปิดเครื่องมือวิเคราะห์ในหน้าเชื่อมดอท
            </Link>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 rounded-full border border-slate-900/15 bg-white text-xs font-bold text-slate-700 shrink-0"
        >
          แก้ข้อมูล
        </button>
        <button
          type="button"
          onClick={onSaveDraft}
          className="flex-1 min-h-[44px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold"
        >
          บันทึกฉบับร่าง
        </button>
      </div>

      {draftNote && (
        <p className="text-[11px] font-semibold text-[#D97706]">{draftNote}</p>
      )}
    </div>
  );
}
