'use client';

import React, { useState } from 'react';
import { ChevronDown, ShieldAlert } from 'lucide-react';

export const PyramidPitchGenerator: React.FC = () => {
  const [problem, setProblem] = useState('ผู้รับเหมาทิ้งงาน โครงสร้างล่าช้า 2 สัปดาห์');
  const [action, setAction] = useState('จัดทีมช่างทดแทน 5 คน พร้อมผู้ควบคุมงานมีใบ กว.');
  const [result, setResult] = useState('เร่งงานคืนทันตามกำหนด ประหยัดค่าปรับวันละ 5,000 บาท');
  const [showInputs, setShowInputs] = useState(false);

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-2">
        <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
          ประโยคสรุปส่งลูกค้าได้ทันที
        </span>
        <p className="text-[13.5px] font-bold text-[#0F172A] leading-relaxed">
          &ldquo;เพื่อแก้ไขปัญหา {problem} ทางเราได้ดำเนินการ {action} ส่งผลให้ {result}&rdquo;
        </p>
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showInputs}
          onClick={() => setShowInputs((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            แก้ข้อความตามงานของคุณ
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showInputs ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showInputs && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-900/[0.07] space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-slate-600">ปัญหาที่เจอ</span>
              <textarea
                rows={2}
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A] resize-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-slate-600">สิ่งที่คุณลงมือทำ</span>
              <textarea
                rows={2}
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A] resize-none"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-bold text-slate-600">ผลลัพธ์ที่ได้</span>
              <textarea
                rows={2}
                value={result}
                onChange={(e) => setResult(e.target.value)}
                className="w-full rounded-xl border border-slate-900/15 bg-[#FAFAFB] px-3 py-2 text-xs text-[#0F172A] focus:outline-none focus:border-[#FF1A1A] resize-none"
              />
            </label>
            <p className="text-[10.5px] text-slate-500">
              โครงสร้างสื่อสารแบบปิรามิด (Problem-Action-Result) สรุปผลลัพธ์ให้จบในประโยคแรก
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const AntiPhishingShield: React.FC = () => {
  const [showBackupGuide, setShowBackupGuide] = useState(false);

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-[#FF1A1A] shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-1">
            <span className="text-[10px] font-bold tracking-[0.1em] text-[#FF1A1A] block">
              กฎเหล็กก่อนโอนเงิน
            </span>
            <p className="text-[13px] font-bold text-[#0F172A] leading-snug">
              หากอีกฝ่ายแจ้งเปลี่ยนเลขบัญชี ให้โทรเช็กเบอร์เดิมที่บันทึกไว้ทุกครั้ง ห้ามกดตอบกลับอีเมลหรือแชทใหม่
            </p>
          </div>
        </div>
        <div className="pt-3 border-t border-slate-900/[0.07] divide-y divide-slate-900/[0.07] text-xs">
          <div className="py-2 flex items-center justify-between gap-2">
            <span className="text-slate-600">ชื่อบัญชีตรงกับสัญญา</span>
            <span className="font-bold text-[#059669]">ต้องตรง 100%</span>
          </div>
          <div className="py-2 flex items-center justify-between gap-2">
            <span className="text-slate-600">ยืนยันเปลี่ยนบัญชี</span>
            <span className="font-bold text-[#0F172A]">โทรกลับเบอร์เดิม</span>
          </div>
        </div>
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showBackupGuide}
          onClick={() => setShowBackupGuide((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูสูตรสำรองไฟล์กันหาย (3-2-1)
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showBackupGuide ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showBackupGuide && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-900/[0.07] divide-y divide-slate-900/[0.07] text-xs">
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <span className="font-mono font-bold text-[#FF1A1A] tabular-nums">03 ชุด</span>
              <span className="text-slate-700 text-right">เก็บสำเนาข้อมูลสำคัญอย่างน้อย 3 ชุด</span>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <span className="font-mono font-bold text-[#0F172A] tabular-nums">02 สื่อ</span>
              <span className="text-slate-700 text-right">แยกคนละที่ เช่น คลาวด์คู่ฮาร์ดดิสก์พกพา</span>
            </div>
            <div className="py-2.5 flex items-baseline justify-between gap-3">
              <span className="font-mono font-bold text-[#059669] tabular-nums">01 ออฟไลน์</span>
              <span className="text-slate-700 text-right">ถอดสายแยกจากอินเทอร์เน็ตกันไฟล์ถูกล็อก</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const UltradianBurnoutTimer: React.FC = () => {
  const [showTips, setShowTips] = useState(false);

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
            จังหวะทำงานต่อรอบ
          </span>
          <div className="text-[36px] font-black leading-[0.9] tracking-[-0.04em] text-[#FF1A1A] tabular-nums mt-1">
            90<span className="text-base font-bold text-slate-500 ml-1">นาที</span>
          </div>
        </div>
        <div className="text-right shrink-0 pl-4 border-l border-slate-900/[0.07]">
          <span className="text-[10px] font-bold tracking-[0.1em] text-slate-500 block">
            พักสายตา
          </span>
          <div className="text-[28px] font-black leading-[0.9] tracking-[-0.04em] text-[#0F172A] tabular-nums mt-1">
            15<span className="text-sm font-bold text-slate-500 ml-1">นาที</span>
          </div>
        </div>
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showTips}
          onClick={() => setShowTips((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูคำแนะนำมื้อเที่ยงและเหตุผลจังหวะพัก
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showTips ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showTips && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-900/[0.07] space-y-2.5 text-xs text-slate-700 leading-relaxed">
            <p>
              <span className="font-bold text-[#0F172A]">รอบสมอง (Ultradian Sprint):</span>{' '}
              ทำงานโฟกัสต่อเนื่อง 90 นาที แล้วลุกยืดเส้นหรือพักสายตา 15 นาที เพื่อให้สมองรีเซ็ต
            </p>
            <p>
              <span className="font-bold text-[#0F172A]">มื้อเที่ยงกันง่วงบ่าย:</span>{' '}
              ลดข้าวขัดสีและน้ำหวาน เพิ่มโปรตีนและผัก เพื่อเลี่ยงอาการง่วงหนักหลังมื้อกลางวัน
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export const ReskillSprintTracker: React.FC = () => {
  const [showMethod, setShowMethod] = useState(false);

  const weeks = [
    { step: '01', period: 'สัปดาห์ 1-2', label: 'เก็บแก่นสำคัญที่ใช้บ่อยที่สุด' },
    { step: '02', period: 'สัปดาห์ 3', label: 'ฝึกอธิบายซ้ำให้คนอื่นเข้าใจง่าย' },
    { step: '03', period: 'สัปดาห์ 4', label: 'ลงมือทำผลงานจริง 3 ชิ้น' },
  ];

  return (
    <div className="space-y-3 font-prompt">
      <div className="rounded-[22px] bg-white border border-slate-900/10 divide-y divide-slate-900/[0.07] overflow-hidden">
        {weeks.map((item) => (
          <div key={item.step} className="px-4 py-3 flex items-baseline gap-3">
            <span className="text-[11px] font-mono font-bold text-[#FF1A1A] tabular-nums shrink-0">
              {item.step}
            </span>
            <div className="min-w-0">
              <span className="text-[10.5px] font-bold text-slate-500 block">
                {item.period}
              </span>
              <span className="text-[13px] font-bold text-[#0F172A] block mt-0.5">
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
        <button
          type="button"
          aria-expanded={showMethod}
          onClick={() => setShowMethod((v) => !v)}
          className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB]"
        >
          <span className="text-xs font-bold text-[#0F172A]">
            ดูวิธีฝึกและหลักการเรียนรู้แบบไว
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
              showMethod ? 'rotate-180 text-[#FF1A1A]' : ''
            }`}
          />
        </button>

        {showMethod && (
          <div className="px-4 pb-4 pt-3 border-t border-slate-900/[0.07] space-y-2 text-xs text-slate-700 leading-relaxed">
            <p>
              <span className="font-bold text-[#0F172A]">แก่น 20%:</span>{' '}
              เลือกเฉพาะหัวข้อที่ใช้จริง 80% ของงาน ไม่ต้องไล่อ่านทุกบทให้เสียเวลา
            </p>
            <p>
              <span className="font-bold text-[#0F172A]">วิธีเล่าซ้ำ (Feynman):</span>{' '}
              ลองเขียนหรือพูดอธิบายด้วยภาษาง่ายๆ จุดไหนติดคือจุดที่ยังไม่แม่น
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
