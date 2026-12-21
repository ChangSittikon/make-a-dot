'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EcosystemTool } from '@/lib/ecosystem-tools/types';
import {
  ShieldCheck,
  CheckCircle2,
  Award,
  Send,
  ChevronRight,
} from 'lucide-react';

interface ToolActionBridgeFooterProps {
  tool: EcosystemTool;
  isDirectorApproved: boolean;
  onApproveDirector: () => void;
  onJumpToCapital?: () => void;
  onClose: () => void;
}

export const ToolHitlGovernanceBox: React.FC<{
  isDirectorApproved: boolean;
  onApproveDirector: () => void;
}> = ({ isDirectorApproved, onApproveDirector }) => {
  const [tier2Input, setTier2Input] = useState('');
  const [showTier2Form, setShowTier2Form] = useState(false);
  const [tier2Submitted, setTier2Submitted] = useState(false);

  const handleTier2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tier2Input.trim()) return;
    setTier2Submitted(true);
    setTier2Input('');
    setTimeout(() => {
      setTier2Submitted(false);
      setShowTier2Form(false);
    }, 2500);
  };

  return (
    <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-slate-900/[0.07] text-[11px]">
        <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#059669]" />
          การรับรองและร่วมอัปเดตเกณฑ์หน้างาน (Tier 2 &amp; Tier 4)
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {isDirectorApproved
            ? '✓ ต้นแบบ • ส่งขอรับรองแล้ว'
            : 'สถานะ: ต้นแบบ • ข้อมูล: Tier 2 Pro'}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShowTier2Form(!showTier2Form)}
          className="min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-900/15 text-[#0F172A] text-xs font-bold hover:border-slate-900/35 transition-colors flex items-center gap-1.5"
        >
          <Award className="w-3.5 h-3.5 text-[#0284C7]" />
          <span>อัปเดตราคากลาง / เคสจริง (Tier 2 Pro)</span>
        </button>

        <button
          type="button"
          onClick={onApproveDirector}
          disabled={isDirectorApproved}
          className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
            isDirectorApproved
              ? 'bg-[#059669] border-[#059669] text-white cursor-default'
              : 'bg-white border-slate-900/20 text-[#0F172A] hover:border-[#059669]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>
            {isDirectorApproved
              ? 'ส่งขอรับรองเรียบร้อยแล้ว'
              : 'ส่งขอรับรองมาตรฐาน (Director)'}
          </span>
        </button>
      </div>

      {showTier2Form && (
        <form onSubmit={handleTier2Submit} className="pt-2 space-y-2 text-xs">
          <textarea
            value={tier2Input}
            onChange={(e) => setTier2Input(e.target.value)}
            placeholder="ป้อนสูตรคำนวณ ราคากลางหน้างานจริง หรือเคสข้อพิพาทเพื่อส่งเข้าคลังรอรับรอง..."
            rows={2}
            className="w-full bg-[#F8FAFC] border border-slate-900/15 rounded-xl p-2.5 text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A] resize-none"
          />
          <div className="flex justify-between items-center gap-2">
            <span className="text-[10px] text-slate-500">
              พักในคลัง Sandbox เพื่อรอ Tier 4 Director ตรวจอนุมัติ
            </span>
            <button
              type="submit"
              className="min-h-[36px] px-3 bg-[#0F172A] text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
            >
              <Send className="w-3 h-3" /> ส่งข้อมูล Tier 2
            </button>
          </div>
        </form>
      )}

      {tier2Submitted && (
        <div className="p-2.5 bg-emerald-50 text-[#059669] rounded-xl text-xs font-bold">
          บันทึกข้อมูลเข้าคลัง Sandbox รอตรวจรับรองเรียบร้อยแล้ว
        </div>
      )}
    </section>
  );
};

export const ToolActionBridgeFooter: React.FC<
  Pick<ToolActionBridgeFooterProps, 'tool' | 'onJumpToCapital' | 'onClose'>
> = ({ tool, onJumpToCapital, onClose }) => {
  const router = useRouter();

  const handleGoBoard = () => {
    onClose();
    router.push(`/board?tab=BOUNTY&source=${encodeURIComponent(tool.code)}`);
  };

  const handleGoWallet = () => {
    onClose();
    router.push(`/wallet?source=${encodeURIComponent(tool.code)}`);
  };

  const handleGoCapital = () => {
    onClose();
    if (onJumpToCapital) {
      onJumpToCapital();
    } else {
      router.push('/ecosystem?tab=CAPITAL');
    }
  };

  return (
    <footer className="p-4 border-t border-slate-900/10 bg-[#FAFAFB] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10.5px] font-bold text-[#0F172A]">
          เอาผลลัพธ์จากเครื่องมือนี้ไปทำอะไรต่อได้ทันที
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] font-bold text-slate-500 hover:text-[#0F172A] px-2 py-1"
        >
          ปิดหน้าต่าง
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <button
          type="button"
          onClick={handleGoBoard}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FF1A1A] hover:bg-red-600 text-white text-xs font-bold flex items-center justify-between gap-1.5 transition-transform active:scale-[0.98]"
        >
          <span className="truncate">ตั้งโจทย์ / หาคนช่วยบนบอร์ด</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={handleGoCapital}
          className="min-h-[40px] px-3 py-2 rounded-xl bg-white border border-slate-900/15 hover:border-slate-900/40 text-[#0F172A] text-xs font-bold flex items-center justify-between gap-1.5 transition-colors"
        >
          <span className="truncate">ส่งเข้าแท็บทำทุน (Cap Table)</span>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>

        <button
          type="button"
          onClick={handleGoWallet}
          className="min-h-[40px] px-3 py-2 rounded-xl bg-white border border-slate-900/15 hover:border-slate-900/40 text-[#0F172A] text-xs font-bold flex items-center justify-between gap-1.5 transition-colors"
        >
          <span className="truncate">ผูกงวดคลังพัก 2 ใน 3 (/wallet)</span>
          <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
        </button>
      </div>
    </footer>
  );
};
