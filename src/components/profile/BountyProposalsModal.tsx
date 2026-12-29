'use client';

import React, { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import BountyNegotiationInbox, {
  NegotiationItem,
  UpgradeProposalItem,
} from '@/components/bounty/BountyNegotiationInbox';
import { Bell, X } from 'lucide-react';

const emptySubscribe = () => () => {};

export interface BountyProposalsModalProps {
  isOpen: boolean;
  onClose: () => void;
  bounty: {
    id: string;
    originDotCode?: string | null;
    rawDescription?: string | null;
    negotiations?: NegotiationItem[];
    upgradeProposals?: UpgradeProposalItem[];
  } | null;
}

export function BountyProposalsModal({
  isOpen,
  onClose,
  bounty,
}: BountyProposalsModalProps) {
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted || !isOpen || !bounty) return null;

  const displayCode =
    bounty.originDotCode || `#DOT-${bounty.id.slice(-6).toUpperCase()}`;

  const cleanDescription = (bounty.rawDescription || 'เควสต์ของคุณ')
    .replace(/^["'“]|["'”]$/g, '')
    .trim();

  const frameEl = document.getElementById('mad-phone-frame');
  const overlayClass = frameEl ? 'absolute inset-0' : 'fixed inset-0';

  const modalContent = (
    <div
      className={`${overlayClass} z-[100] flex items-center justify-center p-3 bg-black/70 backdrop-blur-xs font-prompt animate-fadeIn`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="ข้อเสนอจากผู้เชี่ยวชาญ"
        onClick={(e) => e.stopPropagation()}
        className="bg-white border border-slate-900/15 rounded-[24px] p-4 shadow-2xl max-w-[398px] w-full max-h-[88%] flex flex-col relative z-10 overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FAFAFB] border border-slate-900/10 hover:border-[#FF1A1A] hover:text-[#FF1A1A] text-slate-700 flex items-center justify-center transition-colors cursor-pointer z-20"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center pt-1 pb-3 pr-8 pl-8 border-b border-slate-900/[0.07] shrink-0">
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-[#FAFAFB] border border-slate-900/10 text-slate-600 rounded-full mb-1">
            {displayCode}
          </span>
          <h2 className="text-base font-black text-[#0F172A] tracking-tight flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-[#FF1A1A] shrink-0" />
            <span>ข้อเสนอจากผู้เชี่ยวชาญ</span>
          </h2>
          <p className="text-[11px] text-slate-500 font-medium line-clamp-1 max-w-full mt-0.5">
            {cleanDescription}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto py-2 pr-0.5 scrollable-content">
          <BountyNegotiationInbox
            bountyId={bounty.id}
            initialNegotiations={bounty.negotiations || []}
            initialUpgradeProposals={bounty.upgradeProposals || []}
          />
        </div>

        <div className="pt-3 border-t border-slate-900/[0.07] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[42px] bg-[#0F172A] text-white text-xs font-bold rounded-full transition-opacity hover:opacity-90 cursor-pointer"
          >
            ปิดหน้าต่างนี้
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, frameEl || document.body);
}

export default BountyProposalsModal;
