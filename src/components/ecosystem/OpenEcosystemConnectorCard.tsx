'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Boxes, Layers, Cpu, ArrowUpRight } from 'lucide-react';

interface OpenEcosystemConnectorCardProps {
  activeSidebarTab: string;
  onOpenOmniBuildPlugin: () => void;
  stepCode?: string;
}

type SlotId = 'DIRECTOR_PLUGIN' | 'BIGBOSS_FACTORY' | 'SCOPED_MCP' | null;

export const OpenEcosystemConnectorCard: React.FC<OpenEcosystemConnectorCardProps> = ({
  activeSidebarTab,
  onOpenOmniBuildPlugin,
  stepCode = '02',
}) => {
  const [expandedSlot, setExpandedSlot] = useState<SlotId>(null);

  const toggleSlot = (slot: Exclude<SlotId, null>) => {
    setExpandedSlot((prev) => (prev === slot ? null : slot));
  };

  const isConstruction = activeSidebarTab === 'construction';
  const isMedia = activeSidebarTab === 'ind_11';

  const pluginTitle = isConstruction
    ? 'เครื่องมือถอดแบบและคำนวณงบ 3 มิติ'
    : isMedia
    ? 'เครื่องมือตัดต่อเสียงและวิดีโอ'
    : 'ปลั๊กอินเฉพาะทางประจำสายงาน';

  const pluginSubtitle = isConstruction
    ? 'ต้นแบบสายก่อสร้าง กดเปิดดูรายละเอียด'
    : isMedia
    ? 'ต้นแบบสายสื่อและบันเทิง กดเปิดดูรายละเอียด'
    : 'เปิดรับผู้เชี่ยวชาญนำเครื่องมือมาเชื่อมต่อ';

  return (
    <section className="pt-2 space-y-2.5">
      <div className="flex items-baseline gap-2 px-0.5">
        <span className="text-[11px] font-mono font-bold text-[#FF1A1A]">{stepCode}</span>
        <h3 className="text-xs sm:text-sm font-extrabold text-[#0F172A]">
          เชื่อมต่อไปยังระบบเสริมอื่นได้
        </h3>
      </div>

      <div className="rounded-[22px] bg-white border border-slate-900/10 overflow-hidden divide-y divide-slate-900/[0.07]">
        <div
          className={`transition-all ${
            expandedSlot === 'DIRECTOR_PLUGIN'
              ? 'border-l-[4px] border-l-[#059669]'
              : 'border-l-[4px] border-l-transparent'
          }`}
        >
          <button
            type="button"
            aria-expanded={expandedSlot === 'DIRECTOR_PLUGIN'}
            onClick={() => toggleSlot('DIRECTOR_PLUGIN')}
            className="w-full min-h-[54px] px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Boxes className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#0F172A] block leading-snug">
                  {pluginTitle}
                </span>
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
            <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 text-[11px] text-slate-600">
              <p className="leading-relaxed">
                {isConstruction
                  ? 'ปลั๊กอินต้นแบบ OmniBuild 5D Pro เชื่อมโมเดล SketchUp 2026 แยกต้นทุนชั้น 1/2 (Tier 4 Director รับส่วนแบ่ง 70% ถือสิทธิ์ IP 100%)'
                  : isMedia
                  ? 'เครื่องมือผลิตสื่อเสียงและซิงค์วิดีโอ DOTMV & Suno Brand Audio Studio ประจำสาย 11 สื่อและบันเทิง'
                  : 'เปิดรับตัวจริงประจำวงการเสียบเครื่องมือเฉพาะทาง (Tier 4 Keyman Plugin) รับส่วนแบ่ง 70% และถือสิทธิ์ IP 100%'}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenOmniBuildPlugin}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#FF1A1A] hover:bg-red-600 text-white text-[11px] font-bold transition-transform active:scale-[0.98]"
                >
                  เปิดดูประเมินงบสร้างบ้าน
                </button>
                <Link
                  href="/pitch"
                  className="min-h-[38px] px-3 rounded-xl border border-slate-900/15 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 hover:border-slate-900/35"
                >
                  <span>ดูโครงสร้างรายได้ผู้เชี่ยวชาญ</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
                </Link>
              </div>
            </div>
          )}
        </div>

        <div
          className={`transition-all ${
            expandedSlot === 'BIGBOSS_FACTORY'
              ? 'border-l-[4px] border-l-[#0284C7]'
              : 'border-l-[4px] border-l-transparent'
          }`}
        >
          <button
            type="button"
            aria-expanded={expandedSlot === 'BIGBOSS_FACTORY'}
            onClick={() => toggleSlot('BIGBOSS_FACTORY')}
            className="w-full min-h-[54px] px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Layers className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#0F172A] block">
                  เครื่องมือเฉพาะกิจที่สร้างเสริม
                </span>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  ทำงานแยกพื้นที่ปลอดภัย ไม่แตะข้อมูลเงินหลัก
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
            <div className="px-3.5 pb-3.5 pt-1 text-[11px] text-slate-600 space-y-2.5">
              <p className="leading-relaxed">
                รองรับเว็บแอปเฉพาะกิจจากโรงงาน BigBossEcosystem (9 โมดูล) ทำงานภายใต้กรอบแยกสิทธิ์{' '}
                <span className="font-mono font-bold text-[#0F172A]">Sandbox Iframe</span>{' '}
                ป้องกันการเข้าถึงรหัสผ่านหรือคลังพักเงินหลักโดยตรง
              </p>
              <Link
                href="/docs"
                className="min-h-[38px] px-3 rounded-xl border border-slate-900/15 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 hover:border-slate-900/35"
              >
                <span>อ่านมาตรฐานความปลอดภัยปลั๊กอิน</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </Link>
            </div>
          )}
        </div>

        <div
          className={`transition-all ${
            expandedSlot === 'SCOPED_MCP'
              ? 'border-l-[4px] border-l-[#D97706]'
              : 'border-l-[4px] border-l-transparent'
          }`}
        >
          <button
            type="button"
            aria-expanded={expandedSlot === 'SCOPED_MCP'}
            onClick={() => toggleSlot('SCOPED_MCP')}
            className="w-full min-h-[54px] px-3.5 py-3 flex items-center justify-between gap-3 text-left"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <Cpu className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#0F172A] block">
                  ผู้ช่วย AI อ่านและช่วยร่างงาน
                </span>
                <p className="text-[11px] text-slate-500 leading-snug mt-0.5">
                  จำกัดสิทธิ์อ่านและร่างเท่านั้น ห้ามสั่งโอนเงินเอง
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
              <span className="w-full leading-relaxed">
                เชื่อมต่อ AI ส่วนตัวแบบจำกัดสิทธิ์ (Scoped MCP, Read &amp; Draft Only) และรับบริบทผู้ใช้จากประตู{' '}
                <span className="font-bold text-[#0F172A]">Digitron AI</span>{' '}
                เข้าสู่การตั้งโจทย์และล็อกเงินงวดกุญแจ 2 ใน 3
              </span>
              <Link
                href="/wallet"
                className="min-h-[38px] px-3 rounded-xl border border-slate-900/15 text-[11px] font-bold text-[#0F172A] inline-flex items-center gap-1 hover:border-slate-900/35"
              >
                <span>ดูระบบแบ่งงวดเงิน 4 ช่องทาง</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-500" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
