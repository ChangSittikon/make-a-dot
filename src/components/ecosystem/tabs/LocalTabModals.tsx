'use client';

import React from 'react';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import { NearbyFactoryPin } from '../production/crossTabBridge';
import { Send, MapPin, X } from 'lucide-react';

interface LocalRfqModalProps {
  target: NearbyFactoryPin | null;
  note: string;
  qty: string;
  onNoteChange: (val: string) => void;
  onQtyChange: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LocalRfqModal({
  target,
  note,
  qty,
  onNoteChange,
  onQtyChange,
  onClose,
  onSubmit,
}: LocalRfqModalProps) {
  if (!target) return null;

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
            aria-label="ขอใบเสนอราคาหรือสั่งตัวอย่าง"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-900/12 rounded-[22px] max-w-[398px] w-full p-4 shadow-2xl space-y-3.5 max-h-[88%] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.08]">
              <h3 className="text-sm font-black text-[#0F172A] flex items-center gap-2 min-w-0">
                <Send className="w-4 h-4 text-[#0284C7] shrink-0" />
                <span className="truncate">ขอใบเสนอราคา / สั่งตัวอย่าง</span>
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

            <form onSubmit={onSubmit} className="space-y-3 text-xs">
              <div className="p-3 rounded-[16px] bg-[#FAFAFB] border border-slate-900/[0.08]">
                <div className="font-bold text-[#0F172A]">{target.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  ระยะทาง {target.distanceKm} กม. · {target.moqLabel}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  รายละเอียดสินค้าที่อยากให้เสนอราคา
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => onNoteChange(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  จำนวนล็อตแรกที่สนใจสั่งทดลอง (หน่วย)
                </label>
                <input
                  type="number"
                  value={qty}
                  onChange={(e) => onQtyChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] tabular-nums font-bold focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-4 rounded-full font-bold text-slate-600 border border-slate-900/15 hover:bg-[#FAFAFB]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] px-4 rounded-full bg-[#FF1A1A] hover:opacity-95 text-white font-bold shadow-xs"
                >
                  ส่งคำขอและปักหมุดคู่ค้า
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}

interface LocalAddPinModalProps {
  isOpen: boolean;
  productName: string;
  pinName: string;
  pinArea: string;
  pinMoq: string;
  onNameChange: (val: string) => void;
  onAreaChange: (val: string) => void;
  onMoqChange: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LocalAddPinModal({
  isOpen,
  productName,
  pinName,
  pinArea,
  pinMoq,
  onNameChange,
  onAreaChange,
  onMoqChange,
  onClose,
  onSubmit,
}: LocalAddPinModalProps) {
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
            aria-label="ปักหมุดร้านหรือโรงงานใกล้บ้านเพิ่มเอง"
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-900/12 rounded-[22px] max-w-[398px] w-full p-4 shadow-2xl space-y-3.5 max-h-[88%] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.08]">
              <h3 className="text-sm font-black text-[#0F172A] flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-[#FF1A1A] shrink-0" />
                <span className="truncate">ปักหมุดคู่ค้าใกล้บ้านเพิ่มเอง</span>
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

            <form onSubmit={onSubmit} className="space-y-3 text-xs">
              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  ชื่อโรงงานหรือร้านใกล้บ้าน
                </label>
                <input
                  type="text"
                  required
                  placeholder={`เช่น โรงงานรับผลิต ${productName} ซอยใกล้บ้าน`}
                  value={pinName}
                  onChange={(e) => onNameChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  ย่านหรือถนนที่ตั้ง
                </label>
                <input
                  type="text"
                  placeholder="เช่น บางนา-ตราด กม.12 ห่างจากบ้าน 2 กม."
                  value={pinArea}
                  onChange={(e) => onAreaChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                  งบสั่งซื้อขั้นต่ำโดยประมาณ (บาท)
                </label>
                <input
                  type="number"
                  value={pinMoq}
                  onChange={(e) => onMoqChange(e.target.value)}
                  className="w-full min-h-[40px] px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] tabular-nums font-bold focus:outline-none focus:border-[#0F172A]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] px-4 rounded-full font-bold text-slate-600 border border-slate-900/15 hover:bg-[#FAFAFB]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] px-4 rounded-full bg-[#FF1A1A] hover:opacity-95 text-white font-bold shadow-xs"
                >
                  ปักหมุดลงรายการ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PhoneFramePortal>
  );
}
