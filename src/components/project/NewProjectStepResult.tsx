'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronDown, Loader2, Search } from 'lucide-react';

export interface MissingDotRecommendation {
  id: string;
  title: string;
  desc: string;
  tag: string;
  tagTone: 'amber' | 'emerald';
}

export interface SavedDraftProject {
  id: string;
  title: string;
  industryName?: string;
}

interface NewProjectStepResultProps {
  recommendations: MissingDotRecommendation[];
  knownLabels: string[];
  showDeepDetail: boolean;
  isSaving: boolean;
  savedProject: SavedDraftProject | null;
  draftError: string | null;
  requiresSignIn: boolean;
  onToggleDeepDetail: () => void;
  onBack: () => void;
  onSaveDraft: () => void;
}

export function NewProjectStepResult({
  recommendations,
  knownLabels,
  showDeepDetail,
  isSaving,
  savedProject,
  draftError,
  requiresSignIn,
  onToggleDeepDetail,
  onBack,
  onSaveDraft,
}: NewProjectStepResultProps) {
  return (
    <div className="space-y-4 animate-fadeIn">
      <div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
            ผลวิเคราะห์จากข้อมูลของคุณ
          </span>
          <span
            className={`text-[10px] font-bold ${
              savedProject ? 'text-[#059669]' : 'text-[#0284C7]'
            }`}
          >
            {savedProject ? 'บันทึกลงระบบแล้ว' : 'พร้อมบันทึก'}
          </span>
        </div>
        <h2 className="mt-0.5 text-[15px] font-black text-[#0F172A]">
          จุดสำคัญที่ควรหาเพิ่ม
        </h2>
      </div>

      <div className="divide-y divide-slate-900/[0.07] border-y border-slate-900/[0.07]">
        {recommendations.map((item, idx) => (
          <div key={item.id} className="py-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0F172A]">
                <span className="text-[#FF1A1A] font-black mr-1.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                {item.title}
              </span>
              <span
                className={`text-[10.5px] font-bold shrink-0 ${
                  item.tagTone === 'emerald' ? 'text-[#059669]' : 'text-[#D97706]'
                }`}
              >
                {item.tag}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            {idx === 0 && (
              <Link
                href="/board"
                className="min-h-[36px] inline-flex items-center gap-1 text-xs font-bold text-[#0284C7] hover:underline"
              >
                <Search className="w-3.5 h-3.5" />
                <span>ค้นหาทีมร่วมทำที่บอร์ด</span>
              </Link>
            )}
          </div>
        ))}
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
              <span className="font-bold text-[#0F172A]">สิ่งที่มีอยู่แล้ว: </span>
              {knownLabels.length > 0 ? knownLabels.join(', ') : 'ยังไม่ระบุ (เริ่มจากไอเดียตั้งต้น)'}
            </div>
            <div>
              <span className="font-bold text-[#0F172A]">เมื่อบันทึกฉบับร่าง: </span>
              ระบบจะสร้างโปรเจกต์สถานะ DRAFT พร้อมกระดานแบ่งสัดส่วน (Collaboration Canvas) ให้คุณเชิญทีมต่อได้ทันที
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

      {savedProject ? (
        <div className="pt-3 border-t border-slate-900/[0.07] space-y-2.5">
          <div className="flex items-start gap-2 text-[#059669]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#0F172A]">
                บันทึกฉบับร่างลงระบบแล้ว
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {savedProject.title}
                {savedProject.industryName ? ` · ${savedProject.industryName}` : ''}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/project/${savedProject.id}/edit`}
              className="flex-1 min-h-[44px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center"
            >
              แก้ไขรายละเอียดต่อ
            </Link>
            <Link
              href={`/project/${savedProject.id}/canvas`}
              className="min-h-[44px] px-4 rounded-full border border-slate-900/15 bg-white text-xs font-bold text-[#0F172A] inline-flex items-center justify-center"
            >
              ตั้งแบ่งสัดส่วน
            </Link>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <Link
              href="/profile/projects/manage"
              className="min-h-[36px] inline-flex items-center text-xs font-bold text-[#0284C7] hover:underline"
            >
              ไปหน้าจัดการโปรเจกต์ทั้งหมด
            </Link>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[36px] text-xs font-semibold text-slate-500 hover:text-[#0F172A]"
            >
              สร้างอีกโปรเจกต์
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onBack}
            disabled={isSaving}
            className="min-h-[44px] px-4 rounded-full border border-slate-900/15 bg-white text-xs font-bold text-slate-700 shrink-0 disabled:opacity-50"
          >
            แก้ข้อมูล
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={isSaving}
            className="flex-1 min-h-[44px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>กำลังบันทึก...</span>
              </>
            ) : (
              <span>บันทึกฉบับร่าง</span>
            )}
          </button>
        </div>
      )}

      {draftError && (
        <div className="text-[11px] font-semibold text-[#D97706] space-y-1">
          <p>{draftError}</p>
          {requiresSignIn && (
            <Link
              href="/api/auth/signin?callbackUrl=/project/new"
              className="inline-flex items-center min-h-[36px] text-xs font-bold text-[#0284C7] hover:underline"
            >
              เข้าสู่ระบบเพื่อบันทึกฉบับร่าง
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
