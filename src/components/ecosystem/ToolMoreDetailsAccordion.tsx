'use client';

import React from 'react';
import { ChevronDown, Flame, Sparkles, UserCheck } from 'lucide-react';
import { EcosystemTool, HumanStateContext } from '@/lib/ecosystem-tools/types';
import { ToolHitlGovernanceBox } from './ToolActionBridgeFooter';

export const PLAIN_TOOL_HEADER: Record<string, { title: string; subtitle: string }> = {
  OMNIBUILD_5D_PLUGIN: {
    title: 'ประเมินงบสร้างบ้าน',
    subtitle: 'อ้างอิงจาก OmniBuild 5D Pro',
  },
  BOQ_PRICE_LOCK: {
    title: 'แยกค่าของและค่าแรง',
    subtitle: 'เทียบซื้อเองหรือเหมาจ่าย',
  },
  PROGRESS_BILLING: {
    title: 'คำนวณยอดจ่ายรายงวด',
    subtitle: 'แยกช่องทางจ่ายและภาษี',
  },
  DEFECT_TRIAGE: {
    title: 'เช็กจุดแก้ก่อนจ่ายงวดสุดท้าย',
    subtitle: 'แยกงานโครงสร้างกับงานตกแต่ง',
  },
  TCO_BATNA: {
    title: 'เทียบราคา 3 เจ้าให้คุ้มสุด',
    subtitle: 'บวกค่าส่งและค่าใช้จ่ายแฝงจริง',
  },
  FINANCE_TAX_VAT: {
    title: 'เช็กเงินสำรองและเกณฑ์ภาษี',
    subtitle: 'ดูว่าเงินสดอยู่ได้กี่เดือน',
  },
  PARETO_TIME: {
    title: 'จัดเวลาทำงานสำคัญก่อน',
    subtitle: 'กันเวลาโฟกัสและเวลาฉุกเฉิน',
  },
  CONTRACT_REDLINE: {
    title: 'เช็ก 5 จุดสำคัญก่อนเซ็นสัญญา',
    subtitle: 'ป้องกันงานงอกและค่าปรับบานปลาย',
  },
  PYRAMID_PITCH: {
    title: 'เขียนสรุปสั้นให้เข้าใจทันที',
    subtitle: 'เรียงปัญหา วิธีแก้ และผลลัพธ์',
  },
  ANTI_PHISHING: {
    title: 'เช็กก่อนโอนเงินกันโดนโกง',
    subtitle: 'ตรวจเลขบัญชีและวิธีสำรองไฟล์',
  },
  ULTRADIAN_BURNOUT: {
    title: 'จัดรอบพักสมองกันล้า',
    subtitle: 'ทำงานและพักให้พอดีทั้งวัน',
  },
  RESKILL_30DAY: {
    title: 'ฝึกทักษะใหม่ใน 30 วัน',
    subtitle: 'เก็บแก่นสำคัญและทำผลงานจริง',
  },
};

interface ToolMoreDetailsAccordionProps {
  tool: EcosystemTool;
  context: HumanStateContext;
  versionTag: string;
  expanded: boolean;
  onToggle: () => void;
  isDirectorApproved: boolean;
  onApproveDirector: () => void;
}

export const ToolMoreDetailsAccordion: React.FC<ToolMoreDetailsAccordionProps> = ({
  tool,
  context,
  versionTag,
  expanded,
  onToggle,
  isDirectorApproved,
  onApproveDirector,
}) => {
  const currentD1Advice =
    tool.adaptationD1[context.activeD1] || tool.adaptationD1['D1.1'] || '';

  return (
    <div className="rounded-[20px] bg-white border border-slate-900/10 overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAFAFB] transition-colors"
      >
        <span className="text-xs font-bold text-[#0F172A]">
          ดูคำแนะนำและรายละเอียดเชิงลึก
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
            expanded ? 'rotate-180 text-[#FF1A1A]' : ''
          }`}
        />
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t border-slate-900/[0.07]">
          <div className="pt-2 space-y-1 text-[11px] text-slate-600">
            <div className="font-bold text-[#0F172A] leading-snug break-words">
              {tool.name || tool.title}
            </div>
            <div className="font-mono text-[10px] text-slate-500 break-words">
              รหัส {tool.code} • {versionTag} • {tool.categoryLabel}
            </div>
          </div>

          {currentD1Advice && (
            <div className="pt-3 border-t border-slate-900/[0.07] space-y-1.5">
              <span className="text-[11px] font-bold text-[#0F172A] flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-[#FF1A1A]" />
                แนวทางปรับใช้ตามสถานะของคุณ
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                {currentD1Advice}
              </p>
              {context.isStressAlert && (
                <div className="text-[11px] font-bold text-[#FF1A1A] flex items-start gap-1.5 pt-1">
                  <Flame className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>ลงมือด่วนใน 90 นาที: {tool.stressAdvice}</span>
                </div>
              )}
            </div>
          )}

          {tool.actionChecklist.length > 0 && (
            <div className="pt-3 border-t border-slate-900/[0.07] space-y-1.5">
              <span className="text-[11px] font-bold text-[#0F172A] block">
                ขั้นตอนเช็กก่อนตัดสินใจ
              </span>
              <ul className="space-y-1 text-[11.5px] text-slate-600">
                {tool.actionChecklist.map((act, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="font-mono text-[10px] font-bold text-[#FF1A1A] tabular-nums mt-0.5 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-3 border-t border-slate-900/[0.07] space-y-1">
            <span className="text-[11px] font-bold text-[#0F172A] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#059669]" />
              ต่อยอดสร้างรายได้ (สมการ 6 แกน)
            </span>
            <p className="text-[11.5px] text-slate-600 leading-relaxed">
              นำผลคำนวณหรือรายการตรวจรับนี้ไปตั้งโจทย์หาทีมร่วมทำ เสนอรับงานตรวจสเปก หรือส่งเข้าแท็บทำทุนเพื่อแบ่งหุ้นลงแรงได้ทันที
            </p>
          </div>

          <div className="pt-2 border-t border-slate-900/[0.07]">
            <ToolHitlGovernanceBox
              isDirectorApproved={isDirectorApproved}
              onApproveDirector={onApproveDirector}
            />
          </div>
        </div>
      )}
    </div>
  );
};
