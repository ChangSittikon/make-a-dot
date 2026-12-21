'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Boxes, Layers, Cpu, ArrowUpRight } from 'lucide-react';

interface OpenEcosystemConnectorCardProps {
  activeSidebarTab: string;
  onOpenOmniBuildPlugin: () => void;
  stepCode?: string;
}

type SlotId = 'DIRECTOR_PLUGIN' | 'BIGBOSS_FACTORY' | 'SCOPED_MCP';

export const OpenEcosystemConnectorCard: React.FC<OpenEcosystemConnectorCardProps> = ({
  activeSidebarTab,
  onOpenOmniBuildPlugin,
  stepCode = '02',
}) => {
  const [expandedSlot, setExpandedSlot] = useState<SlotId>('DIRECTOR_PLUGIN');

  const isConstruction = activeSidebarTab === 'construction';
  const isMedia = activeSidebarTab === 'ind_11';

  const pluginTitle = isConstruction
    ? 'OmniBuild 5D Pro (BIM 3D/5D & ถอดงบ BOQ)'
    : isMedia
    ? 'DOTMV & Suno Brand Audio Studio'
    : 'สล็อตปลั๊กอินประจำสายงาน (Tier 4 Keyman Plugin)';

  const pluginSubtitle = isConstruction
    ? 'ปลั๊กอินต้นแบบสาย 01 ก่อสร้างฯ • เชื่อม SketchUp 2026 + แยกต้นทุนชั้น 1/2'
    : isMedia
    ? 'เครื่องมือผลิตสื่อเสียงและซิงค์วิดีโอประจำสาย 11 สื่อและบันเทิง'
    : 'เปิดรับตัวจริงประจำวงการเสียบเครื่องมือเฉพาะทาง • รับส่วนแบ่ง 70% ถือ IP 100%';

  return (
    <section className="pt-2 space-y-2.5">
      {/* Section Header — Plain Human Question */}
      <div className="flex items-baseline justify-between gap-2 px-0.5">
        <div className="flex items-baseline gap-2">
          <span className="text-[11px] font-mono font-bold text-[#FF1A1A]">{stepCode}</span>
          <h3 className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
            หน้านี้เชื่อมกับปลั๊กอินและระบบไหนต่อ
          </h3>
        </div>
        <span className="text-[9.5px] font-mono uppercase tracking-[0.12em] text-slate-400">
          OPEN ARCHITECTURE
        </span>
      </div>

      {/* Single Clean Outer Card — 1px Hairline Rows Only */}
      <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden divide-y divide-slate-900/[0.07]">
        {/* Slot 1: Certified Tier 4 Director Plugin */}
        <div
          className={`transition-all ${
            expandedSlot === 'DIRECTOR_PLUGIN'
              ? 'border-l-[4px] border-l-[#059669]'
              : 'border-l-[4px] border-l-transparent'
          }`}
        >
          <button
            type="button"
            onClick={() => setExpandedSlot('DIRECTOR_PLUGIN')}
            className="w-full min-h-[52px] px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Boxes className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#0F172A] truncate">
                    {pluginTitle}
                  </span>
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-[#059669]">
                    PROTOTYPE • 70% SHARE
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  {pluginSubtitle}
                </p>
              </div>
            </div>
            <span className="w-6 h-6 rounded-full border border-slate-900/10 flex items-center justify-center shrink-0 text-slate-600">
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedSlot === 'DIRECTOR_PLUGIN' ? 'rotate-90 text-[#059669]' : ''
                }`}
              />
            </span>
          </button>

          {expandedSlot === 'DIRECTOR_PLUGIN' && (
            <div className="px-3.5 pb-3.5 pt-1 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenOmniBuildPlugin}
                className="min-h-[36px] px-3.5 rounded-xl bg-[#FF1A1A] hover:bg-red-600 text-white text-[11px] font-bold transition-transform active:scale-[0.98]"
              >
                เปิดจำลองปลั๊กอิน OmniBuild 5D Pro ›
              </button>
              <Link
                href="/pitch"
                className="min-h-[36px] px-3 rounded-xl border border-slate-900/15 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 hover:border-slate-900/35"
              >
                <span>โครงสร้างรายได้ Director 3 ท่อ</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </Link>
            </div>
          )}
        </div>

        {/* Slot 2: BigBossEcosystem App Factory (Sandbox Iframe) */}
        <div
          className={`transition-all ${
            expandedSlot === 'BIGBOSS_FACTORY'
              ? 'border-l-[4px] border-l-[#0284C7]'
              : 'border-l-[4px] border-l-transparent'
          }`}
        >
          <button
            type="button"
            onClick={() => setExpandedSlot('BIGBOSS_FACTORY')}
            className="w-full min-h-[52px] px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Layers className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#0F172A]">
                    BigBossEcosystem (โรงงานเว็บแอป &amp; AI เลขาส่วนตัว)
                  </span>
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-[#0284C7]">
                    SANDBOX IFRAME
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  บันไดคู่รับเครื่องมือเฉพาะกิจที่ผู้ใช้หรือ Director สร้างจาก BigBoss 9 โมดูลมาเสียบใช้งาน
                </p>
              </div>
            </div>
            <span className="w-6 h-6 rounded-full border border-slate-900/10 flex items-center justify-center shrink-0 text-slate-600">
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedSlot === 'BIGBOSS_FACTORY' ? 'rotate-90 text-[#0284C7]' : ''
                }`}
              />
            </span>
          </button>

          {expandedSlot === 'BIGBOSS_FACTORY' && (
            <div className="px-3.5 pb-3.5 pt-1 text-[11px] text-slate-600 space-y-2">
              <p>
                ทำงานภายใต้กรอบแยกสิทธิ์ <span className="font-mono font-bold text-[#0F172A]">Sandbox Iframe</span> ป้องกันการเข้าถึงรหัสผ่านหรือคลังพักเงินหลักโดยตรง
              </p>
              <Link
                href="/docs"
                className="min-h-[36px] px-3 rounded-xl border border-slate-900/15 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 hover:border-slate-900/35"
              >
                <span>อ่านมาตรฐานความปลอดภัยปลั๊กอิน (/docs)</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </Link>
            </div>
          )}
        </div>

        {/* Slot 3: Scoped MCP + Digitron AI Front-Door */}
        <div
          className={`transition-all ${
            expandedSlot === 'SCOPED_MCP'
              ? 'border-l-[4px] border-l-[#D97706]'
              : 'border-l-[4px] border-l-transparent'
          }`}
        >
          <button
            type="button"
            onClick={() => setExpandedSlot('SCOPED_MCP')}
            className="w-full min-h-[52px] px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Cpu className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-bold text-[#0F172A]">
                    AI ส่วนตัว (Scoped MCP) &amp; ขาเข้า Digitron AI
                  </span>
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-[#D97706]">
                    READ &amp; DRAFT ONLY
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  เชื่อม AI ช่วยอ่านบริบทและร่างสเปกงานได้รวดเร็ว (ล็อกสิทธิ์ห้ามสั่งโอนเงินเอง)
                </p>
              </div>
            </div>
            <span className="w-6 h-6 rounded-full border border-slate-900/10 flex items-center justify-center shrink-0 text-slate-600">
              <ChevronRight
                className={`w-3.5 h-3.5 transition-transform ${
                  expandedSlot === 'SCOPED_MCP' ? 'rotate-90 text-[#D97706]' : ''
                }`}
              />
            </span>
          </button>

          {expandedSlot === 'SCOPED_MCP' && (
            <div className="px-3.5 pb-3.5 pt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
              <span className="w-full">
                รับบริบทผู้ใช้งานจากประตูหน้าบ้าน <span className="font-bold text-[#0F172A]">Digitron AI</span> เข้าสู่การตั้งโจทย์และล็อกเงินงวดกุญแจ 2 ใน 3
              </span>
              <Link
                href="/wallet"
                className="min-h-[36px] px-3 rounded-xl border border-slate-900/15 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 hover:border-slate-900/35"
              >
                <span>ตรวจคลังพักมูลค่า 4 ช่องทาง (/wallet)</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
