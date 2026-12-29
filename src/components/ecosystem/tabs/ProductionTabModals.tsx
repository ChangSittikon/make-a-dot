'use client';

import React, { useState } from 'react';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import { NongDot } from '@/components/flow/NongDot';
import { Key, CheckCircle2, Loader2, X, ChevronDown, ChevronUp } from 'lucide-react';

interface ProductionGeneratingModalProps {
  isOpen: boolean;
  generatingName: string;
  generatingPhase: number;
}

const PHASES = [
  { phase: 1, label: 'ปรับหน่วยสินค้าให้เทียบราคากันได้ตรงๆ' },
  { phase: 2, label: 'แยกขั้นตอนตั้งแต่ต้นน้ำถึงปลายน้ำ' },
  { phase: 3, label: 'หาจุดทำกำไรและช่องทางแทรกตัว 4 แบบ' },
  { phase: 4, label: 'ประเมินความน่าทำและเช็กเครื่องมือที่มี' },
];

export function ProductionGeneratingModal({
  isOpen,
  generatingName,
  generatingPhase,
}: ProductionGeneratingModalProps) {
  if (!isOpen) return null;

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${inFrame ? 'absolute inset-0' : 'fixed inset-0'} z-[100] bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 font-prompt`}
        >
          <div
            role="status"
            aria-live="polite"
            className="bg-white border border-slate-900/12 rounded-[22px] max-w-[398px] w-full p-5 text-center space-y-4 shadow-2xl"
          >
            <div className="h-12 flex items-center justify-center">
              <NongDot mood="launch" size={20} />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#FF1A1A] block">
                กำลังวิเคราะห์
              </span>
              <h3 className="text-base font-black text-[#0F172A]">
                กำลังแยกเส้นทางสินค้า
              </h3>
              <p className="text-xs font-bold text-[#FF1A1A] truncate">
                &quot;{generatingName}&quot;
              </p>
            </div>

            <div className="divide-y divide-slate-900/[0.07] text-left border-t border-b border-slate-900/[0.08] text-xs">
              {PHASES.map((s) => {
                const isDone = generatingPhase > s.phase;
                const isCurrent = generatingPhase === s.phase;
                return (
                  <div
                    key={s.phase}
                    className={`py-2.5 flex items-center gap-2.5 ${
                      isDone
                        ? 'text-[#059669] font-medium'
                        : isCurrent
                        ? 'text-[#0F172A] font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#FF1A1A] shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-300 shrink-0" />
                    )}
                    <span className="leading-snug">{s.label}</span>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] text-slate-500">
              ใช้เวลาประมาณ 1-3 วินาที เสร็จแล้วจะเปิดหน้าผังให้อัตโนมัติ
            </p>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}

interface ProductionApiKeyModalProps {
  isOpen: boolean;
  apiKeyInput: string;
  onApiKeyChange: (val: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export function ProductionApiKeyModal({
  isOpen,
  apiKeyInput,
  onApiKeyChange,
  onClose,
  onSave,
}: ProductionApiKeyModalProps) {
  const [showTech, setShowTech] = useState(false);

  if (!isOpen) return null;

  return (
    <PhoneFramePortal>
      {(inFrame) => (
        <div
          className={`${inFrame ? 'absolute inset-0' : 'fixed inset-0'} z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 font-prompt`}
          onClick={onClose}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="ตั้งค่าคีย์ผู้ช่วยวิเคราะห์"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-900/12 rounded-[22px] max-w-[398px] w-full p-4 shadow-2xl space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.08]">
              <h3 className="text-sm font-black text-[#0F172A] flex items-center gap-2 min-w-0">
                <Key className="w-4 h-4 text-[#FF1A1A] shrink-0" />
                <span className="truncate">ตั้งค่าคีย์วิเคราะห์สด (ทางเลือก)</span>
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่าง"
                className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-[#FF1A1A] hover:text-[#FF1A1A] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[12px] text-slate-600 leading-relaxed">
              ถ้าไม่กรอก ระบบก็ยังวิเคราะห์เส้นทางสินค้าได้ครบทุกขั้นตอนตามข้อมูลในเครื่อง
            </p>

            <div>
              <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                คีย์เชื่อมต่อ (เก็บไว้ในเครื่องของคุณเท่านั้น)
              </label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={apiKeyInput}
                onChange={(e) => onApiKeyChange(e.target.value)}
                className="w-full min-h-[40px] text-xs px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
              />
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowTech((v) => !v)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#0F172A] min-h-[28px]"
              >
                <span>{showTech ? 'ซ่อนรายละเอียดเทคนิค' : 'ดูรายละเอียดเทคนิค'}</span>
                {showTech ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {showTech && (
                <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed bg-[#FAFAFB] p-2.5 rounded-xl border border-slate-900/[0.07]">
                  ใช้ Google Gemini API Key (Gemini 2.5 Flash) สำหรับ AI Product JSON Generator
                  Engine (Unit Normalization &amp; 5 Vertical Nodes) หากเว้นว่างจะใช้ Smart Archetype
                  Engine แบบออฟไลน์แทน
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 rounded-full text-xs font-bold text-slate-600 border border-slate-900/15 hover:bg-[#FAFAFB]"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={onSave}
                className="flex-1 min-h-[42px] px-4 rounded-full bg-[#FF1A1A] hover:opacity-95 text-white text-xs font-bold"
              >
                บันทึกคีย์
              </button>
            </div>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}
