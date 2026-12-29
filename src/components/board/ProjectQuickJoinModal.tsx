'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import { computeProjectReadiness, cleanIndustryName } from '@/lib/project-readiness';
import type { ProjectItem } from './ProjectListTab';

interface ProjectQuickJoinModalProps {
  project: ProjectItem;
  isSaved: boolean;
  isSignedIn: boolean;
  onToggleSave: (projectId: string) => void;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

const ROLE_OPTIONS = [
  { value: 'MEMBER', label: 'สมาชิกทีม', desc: 'ช่วยพัฒนาหรือบริหารโปรเจกต์' },
  { value: 'CONTRACTOR', label: 'ผู้รับจ้าง / ช่าง', desc: 'รับงานเฉพาะส่วนตามงวดเงิน' },
  { value: 'INVESTOR', label: 'ผู้ร่วมลงทุน', desc: 'สนับสนุนเงินทุนหรือทรัพยากร' },
] as const;

export const ProjectQuickJoinModal: React.FC<ProjectQuickJoinModalProps> = ({
  project,
  isSaved,
  isSignedIn,
  onToggleSave,
  onClose,
  onSuccess,
}) => {
  const [role, setRole] = useState<'MEMBER' | 'CONTRACTOR' | 'INVESTOR'>('MEMBER');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  const readiness = computeProjectReadiness(project);
  const budgetText =
    typeof project.budgetSatang === 'number' && project.budgetSatang > 0
      ? `฿${(project.budgetSatang / 100).toLocaleString()}`
      : 'เตรียมระดมทุน';

  const handleSubmit = async () => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(project.id)}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data?.error || 'ส่งคำขอเข้าร่วมทีมไม่สำเร็จ กรุณาลองใหม่');
        return;
      }
      const message = 'ส่งคำขอเข้าร่วมทีมแล้ว รอเจ้าของโปรเจกต์ตอบรับ';
      setDoneMsg(message);
      onSuccess(message);
    } catch {
      setErrorMsg('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${
            inFrame ? 'absolute' : 'fixed'
          } inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-3 sm:items-center`}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="ขอเข้าร่วมทีมโปรเจกต์"
        >
          <div
            className="w-full max-w-[398px] max-h-[85%] overflow-y-auto rounded-[24px] border border-slate-900/10 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FF1A1A]">
                    ขอร่วมทีม
                  </span>
                  {project.isEndorsed && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <i className="fa-solid fa-shield-halved text-[10px]" />
                      รับรองแล้ว
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-base font-bold leading-snug text-[#0F172A]">
                  {project.title || 'ไม่ได้ระบุชื่อโปรเจกต์'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {cleanIndustryName(project.industry?.name)} · งบ {budgetText}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleSave(project.id)}
                  aria-label={isSaved ? 'เลิกบันทึกโปรเจกต์' : 'บันทึกโปรเจกต์'}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-500 transition hover:border-[#FF1A1A] cursor-pointer"
                >
                  <i className={`${isSaved ? 'fa-solid text-[#FF1A1A]' : 'fa-regular text-slate-400'} fa-heart text-sm`} />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-500 transition hover:text-[#0F172A] cursor-pointer"
                >
                  <i className="fa-solid fa-xmark text-sm" />
                </button>
              </div>
            </div>

            {/* Real 5-Point Readiness Breakdown */}
            <div className="mt-4 border-t border-slate-900/[0.07] pt-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">คะแนนความพร้อมจริง</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F172A] tabular-nums">
                  <i className="fa-solid fa-star text-amber-400 text-[11px]" />
                  {readiness.score}/{readiness.maxScore}
                </span>
              </div>
              <ul className="space-y-1.5">
                {readiness.checks.map((item) => (
                  <li key={item.key} className="flex items-center gap-2 text-xs">
                    <i
                      className={`fa-solid ${
                        item.passed ? 'fa-circle-check text-emerald-600' : 'fa-circle text-slate-200'
                      } text-[11px] shrink-0`}
                    />
                    <span className={item.passed ? 'text-slate-700' : 'text-slate-400'}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Role Selector */}
            <div className="mt-4 border-t border-slate-900/[0.07] pt-3.5">
              <p className="mb-2 text-xs font-bold text-[#0F172A]">เลือกบทบาทที่ต้องการเข้าร่วม</p>
              <div className="space-y-1.5">
                {ROLE_OPTIONS.map((opt) => {
                  const selected = role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      className={`flex w-full min-h-[44px] items-center justify-between rounded-xl border px-3 py-2 text-left transition cursor-pointer ${
                        selected
                          ? 'border-2 border-[#FF1A1A] bg-white'
                          : 'border-slate-900/10 bg-white hover:border-slate-900/25'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-[#0F172A]">{opt.label}</p>
                        <p className="text-[11px] text-slate-500">{opt.desc}</p>
                      </div>
                      <span
                        className={`h-3.5 w-3.5 rounded-full border-2 shrink-0 ${
                          selected ? 'border-[#FF1A1A] bg-[#FF1A1A]' : 'border-slate-300 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Feedback Banner */}
            {errorMsg && (
              <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-[#FF1A1A]">
                {errorMsg}
              </div>
            )}
            {doneMsg && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
                {doneMsg}
              </div>
            )}
            {!isSignedIn && !errorMsg && !doneMsg && (
              <p className="mt-3 text-[11px] text-slate-500">
                กรุณาเข้าสู่ระบบที่มุมขวาบนก่อนส่งคำขอเข้าร่วมทีม หรือกดดูรายละเอียดโปรเจกต์ได้เลย
              </p>
            )}

            {/* Actions */}
            <div className="mt-4 flex flex-col gap-2">
              {!doneMsg && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#FF1A1A] px-4 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'กำลังส่งคำขอ...' : 'ส่งคำขอเข้าร่วมทีม'}
                </button>
              )}
              <Link
                href={`/project/${project.id}`}
                onClick={onClose}
                className="flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-full border border-slate-900/15 bg-white px-4 text-xs font-bold text-[#0F172A] transition hover:border-slate-900/40"
              >
                ดูรายละเอียดโปรเจกต์เต็ม
                <i className="fa-solid fa-arrow-right text-[10px]" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
};
