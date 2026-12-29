'use client';

import React from 'react';
import { X } from 'lucide-react';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import { ExpertDemandMonitoringView } from '@/components/ecosystem/ExpertDemandMonitoringView';

interface BoardDemandSheetProps {
  open: boolean;
  onClose: () => void;
  onSelectOccupation: (name: string) => void;
  onSelectSkill: (name: string) => void;
}

export function BoardDemandSheet({
  open,
  onClose,
  onSelectOccupation,
  onSelectSkill,
}: BoardDemandSheetProps) {
  if (!open) return null;

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${
            inFrame ? 'absolute' : 'fixed'
          } inset-0 z-50 flex items-end justify-center bg-slate-900/45 pt-10`}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="สถิติความต้องการตลาดทั้งหมด"
        >
          <div
            className="flex max-h-[88%] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[28px] border-t border-slate-900/10 bg-[#FAFAFB] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-slate-900/[0.08] bg-white px-4 py-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FF1A1A]">
                  STATISTICS
                </p>
                <h3 className="text-sm font-bold text-[#0F172A]">สถิติความต้องการตลาดทั้งหมด</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างสถิติ"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition hover:border-slate-900/35 hover:text-[#0F172A] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4">
              <ExpertDemandMonitoringView
                mode="public"
                onSelectOccupation={(name) => {
                  onClose();
                  onSelectOccupation(name);
                }}
                onSelectSkill={(name) => {
                  onClose();
                  onSelectSkill(name);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}
