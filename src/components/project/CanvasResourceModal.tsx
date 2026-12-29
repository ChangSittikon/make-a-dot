'use client';

import React from 'react';
import { X } from 'lucide-react';

export interface NewCanvasResource {
  label: string;
  category: string;
  value: string;
  icon: string;
}

interface CanvasResourceModalProps {
  isOpen: boolean;
  resource: NewCanvasResource;
  isSubmitting: boolean;
  onChange: (next: NewCanvasResource) => void;
  onClose: () => void;
  onSave: () => void;
}

export default function CanvasResourceModal({
  isOpen,
  resource,
  isSubmitting,
  onChange,
  onClose,
  onSave,
}: CanvasResourceModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="absolute inset-0 bg-black/55 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="เพิ่มทรัพยากรที่นำมาลง"
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-[22px] border border-slate-900/10 p-5 w-full max-w-[390px] max-h-[85%] overflow-y-auto shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-900/[0.07]">
          <h3 className="font-black text-base text-[#0F172A]">เพิ่มทรัพยากร</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 rounded-full bg-[#FAFAFB] border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-[#FF1A1A] hover:text-[#FF1A1A]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <label className="block">
            <span className="text-[11px] font-bold text-slate-500">ชื่อทรัพยากร</span>
            <input
              type="text"
              value={resource.label}
              onChange={(e) => onChange({ ...resource, label: e.target.value })}
              placeholder="เช่น ห้องอัด, แรงงาน, กล้อง"
              className="mt-1 w-full min-h-[40px] border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none bg-transparent text-sm font-semibold text-[#0F172A]"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-500">ประเภท</span>
            <select
              value={resource.category}
              onChange={(e) => onChange({ ...resource, category: e.target.value })}
              className="mt-1 w-full min-h-[40px] border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none bg-transparent text-sm font-semibold text-[#0F172A]"
            >
              <option value="EQUIPMENT">อุปกรณ์</option>
              <option value="LABOR">แรงงาน</option>
              <option value="CASH">เงินสด</option>
              <option value="VENUE">สถานที่</option>
              <option value="IP">ลิขสิทธิ์และไอเดีย</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-bold text-slate-500">มูลค่าเทียบเท่า (บาท)</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={resource.value}
              onChange={(e) => onChange({ ...resource, value: e.target.value })}
              className="mt-1 w-full min-h-[40px] border-b border-slate-900/20 focus:border-[#FF1A1A] outline-none bg-transparent text-sm font-bold text-[#0F172A] tabular-nums"
            />
          </label>
        </div>

        <div className="pt-2 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[42px] rounded-full border border-slate-900/15 bg-white text-xs font-bold text-slate-700"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSubmitting}
            className="flex-1 min-h-[42px] rounded-full bg-[#FF1A1A] text-white text-xs font-bold disabled:opacity-60"
          >
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึก'}
          </button>
        </div>
      </div>
    </div>
  );
}
