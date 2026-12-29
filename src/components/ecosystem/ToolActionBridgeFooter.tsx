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
    <section className="space-y-2.5 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
        <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
          การรับรองและอัปเดตเกณฑ์หน้างาน
        </span>
        <span className="font-mono text-[10px] text-slate-500">
          {isDirectorApproved ? 'ส่งขอรับรองแล้ว' : 'ต้นแบบ • Tier 2 & 4'}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowTier2Form(!showTier2Form)}
          className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-slate-900/15 text-[#0F172A] text-xs font-bold hover:border-slate-900/35 transition-colors flex items-center justify-center gap-1.5"
        >
          <Award className="w-3.5 h-3.5 text-[#0284C7] shrink-0" />
          <span>อัปเดตราคากลาง / เคสจริง (Tier 2 Pro)</span>
        </button>

        <button
          type="button"
          onClick={onApproveDirector}
          disabled={isDirectorApproved}
          className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border ${
            isDirectorApproved
              ? 'bg-[#059669] border-[#059669] text-white cursor-default'
              : 'bg-white border-slate-900/20 text-[#0F172A] hover:border-[#059669]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>
            {isDirectorApproved
              ? 'ส่งขอรับรองเรียบร้อยแล้ว'
              : 'ส่งขอรับรองมาตรฐาน (Director)'}
          </span>
        </button>
      </div>

      {showTier2Form && (
        <form onSubmit={handleTier2Submit} className="pt-1 space-y-2 text-xs">
          <textarea
            value={tier2Input}
            onChange={(e) => setTier2Input(e.target.value)}
            placeholder="ป้อนสูตรคำนวณ ราคากลางหน้างานจริง หรือเคสข้อพิพาทเพื่อส่งรอรับรอง..."
            rows={2}
            className="w-full bg-[#F8FAFC] border border-slate-900/15 rounded-xl p-2.5 text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A] resize-none"
          />
          <div className="flex flex-col gap-2">
            <span className="text-[10px] text-slate-500">
              พักในคลังทดลองเพื่อรอผู้รับรอง (Tier 4 Director) อนุมัติ
            </span>
            <button
              type="submit"
              className="w-full min-h-[40px] px-3 bg-[#0F172A] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Send className="w-3 h-3" /> ส่งข้อมูล
            </button>
          </div>
        </form>
      )}

      {tier2Submitted && (
        <div className="p-2.5 bg-emerald-50 text-[#059669] rounded-xl text-xs font-bold">
          บันทึกข้อมูลรอตรวจรับรองเรียบร้อยแล้ว
        </div>
      )}
    </section>
  );
};

export const ToolActionBridgeFooter: React.FC<
  Pick<ToolActionBridgeFooterProps, 'tool' | 'onJumpToCapital' | 'onClose'>
> = ({ tool, onJumpToCapital, onClose }) => {
  const router = useRouter();
  const isConstruction = tool.category === 'CONSTRUCTION';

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

  const handleGoBoq = () => {
    onClose();
    router.push('/boq');
  };

  return (
    <footer className="px-4 pt-3 pb-3.5 border-t border-slate-900/10 bg-white space-y-2 shrink-0">
      <button
        type="button"
        onClick={isConstruction ? handleGoBoq : handleGoBoard}
        className="w-full min-h-[44px] px-4 rounded-xl bg-[#FF1A1A] hover:bg-red-600 text-white text-[13px] font-bold flex items-center justify-between gap-2 transition-transform active:scale-[0.98]"
      >
        <span className="truncate">
          {isConstruction ? 'เช็กใบเสนอราคาช่าง' : 'ตั้งโจทย์หาคนช่วย'}
        </span>
        <ChevronRight className="w-4 h-4 shrink-0" />
      </button>

      <div className="grid grid-cols-3 divide-x divide-slate-900/10 text-[11px] font-bold text-[#0F172A]">
        {isConstruction && (
          <button
            type="button"
            onClick={handleGoBoard}
            className="min-h-[38px] px-2 hover:text-[#FF1A1A] transition-colors truncate"
          >
            หาคนช่วย
          </button>
        )}
        <button
          type="button"
          onClick={handleGoCapital}
          className={`min-h-[38px] px-2 hover:text-[#FF1A1A] transition-colors truncate ${
            isConstruction ? '' : 'col-span-2'
          }`}
        >
          แบ่งทุนทีม
        </button>
        <button
          type="button"
          onClick={handleGoWallet}
          className="min-h-[38px] px-2 hover:text-[#FF1A1A] transition-colors truncate"
        >
          งวดเงิน
        </button>
      </div>
    </footer>
  );
};
