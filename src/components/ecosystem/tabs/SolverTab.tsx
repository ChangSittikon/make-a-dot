'use client';

import React, { useState } from 'react';
import { ProblemToolItem } from '../types';
import { PROBLEM_TOOLS_LIST } from '../constants';
import { PhoneFramePortal } from '@/components/shared/PhoneFramePortal';
import { ChevronDown, ChevronUp, X, Send, Bell } from 'lucide-react';

export const SolverTab: React.FC = () => {
  const [solverFilter, setSolverFilter] = useState<'ALL' | 'DISPUTE' | 'WORKFORCE' | 'QUALITY'>('ALL');
  const [activeToolModal, setActiveToolModal] = useState<ProblemToolItem | null>(null);
  const [expandedToolId, setExpandedToolId] = useState<string | null>(null);
  const [contractRef, setContractRef] = useState('');
  const [issueNote, setIssueNote] = useState('');
  const [notice, setNotice] = useState<string | null>(null);

  const filteredTools = solverFilter === 'ALL'
    ? PROBLEM_TOOLS_LIST
    : PROBLEM_TOOLS_LIST.filter((t) => t.category === solverFilter);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollable-content pb-24 font-prompt bg-[#FAFAFB]">
      {notice && (
        <div className="rounded-[16px] bg-white border border-[#059669]/30 px-3.5 py-2.5 text-[11.5px] font-bold text-[#0F172A] shadow-xs">
          {notice}
        </div>
      )}

      {/* Header */}
      <div className="space-y-1 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold text-[#D97706] uppercase tracking-[0.14em]">
            3 ตัวช่วยด่วน
          </span>
        </div>
        <h2 className="text-[17px] font-black text-[#0F172A] leading-snug tracking-tight">
          ติดปัญหาหน้างาน ทำยังไงต่อ
        </h2>
        <p className="text-[12px] text-slate-500 leading-relaxed">
          ใช้แก้เรื่องเงินงวดสะดุด งานไม่ผ่านตรวจรับ หรือช่างทิ้งงาน มีคนกลางช่วยดูแล
        </p>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-1.5 overflow-x-auto hide-scrollbar py-0.5">
        {[
          { id: 'ALL', label: 'ทั้งหมด' },
          { id: 'DISPUTE', label: 'เงินงวด/สัญญา' },
          { id: 'WORKFORCE', label: 'แรงงาน/ทีมช่าง' },
          { id: 'QUALITY', label: 'คุณภาพ/รับประกัน' },
        ].map((tab) => {
          const isActive = solverFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSolverFilter(tab.id as typeof solverFilter)}
              className={`min-h-[36px] px-3 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors border ${
                isActive
                  ? 'bg-white text-[#0F172A] border-[#0F172A] border-b-2 border-b-[#FF1A1A]'
                  : 'bg-white text-slate-600 border-slate-900/10 hover:border-slate-900/25'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Problem Tool List (Single clean outer card with 1px hairlines) */}
      <div className="rounded-[22px] bg-white border border-slate-900/10 divide-y divide-slate-900/[0.07] overflow-hidden">
        {filteredTools.map((tool, idx) => {
          const isExpanded = expandedToolId === tool.id;
          return (
            <div key={tool.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-[13.5px] font-extrabold text-[#0F172A] leading-snug">
                      {tool.title}
                    </h3>
                  </div>
                  <span className="text-[11px] text-slate-500 block mt-0.5">
                    {tool.categoryLabel} · ใช้เวลาตอบกลับ {tool.slaTime}
                  </span>
                </div>
              </div>

              <p className="text-[12px] text-slate-600 leading-relaxed">
                {tool.description}
              </p>

              {/* Progressive Disclosure for steps */}
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setExpandedToolId(isExpanded ? null : tool.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 hover:text-[#0F172A] min-h-[36px]"
                >
                  <span>{isExpanded ? 'ซ่อนขั้นตอน' : 'ดูขั้นตอนดำเนินการ'}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setContractRef('');
                    setIssueNote('');
                    setActiveToolModal(tool);
                  }}
                  className="min-h-[36px] px-4 rounded-full bg-[#0F172A] hover:opacity-90 text-white font-bold text-[11.5px] transition-opacity shrink-0"
                >
                  เปิดใช้ตัวช่วยนี้
                </button>
              </div>

              {isExpanded && (
                <div className="pt-2.5 border-t border-slate-900/[0.07] space-y-1.5 text-[11.5px] text-slate-600">
                  <span className="text-[10.5px] font-bold text-slate-500 block">
                    ขั้นตอนและระดับผู้ดูแล (Tier {tool.tierSupport} · SLA {tool.slaTime})
                  </span>
                  {tool.steps.map((st, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className="text-[10.5px] font-mono font-bold text-[#FF1A1A] pt-0.5 shrink-0">
                        {i + 1}.
                      </span>
                      <span className="leading-snug">{st}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Emergency Hotline Card */}
      <div className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#FF1A1A] shrink-0" />
          <span className="text-[11px] font-bold text-[#FF1A1A] uppercase tracking-[0.12em]">
            แจ้งเหตุด่วน
          </span>
        </div>
        <p className="text-[12px] text-slate-600 leading-relaxed">
          หากงานหยุดชะงักเกิน 48 ชั่วโมง หรือมีข้อผิดสัญญาชัดเจน กดแจ้งให้กรรมการกลางช่วยพักเงินและตรวจสอบ
        </p>
        <button
          type="button"
          onClick={() => showNotice('ส่งแจ้งเหตุด่วนให้กรรมการกลางเรียบร้อยแล้ว')}
          className="w-full min-h-[42px] px-4 rounded-full bg-[#FF1A1A] hover:opacity-95 active:scale-[0.98] text-white text-[12px] font-bold flex items-center justify-center gap-1.5 transition-all"
        >
          <Bell className="w-3.5 h-3.5" />
          <span>แจ้งเหตุด่วนให้กรรมการกลาง</span>
        </button>
      </div>

      {/* Tool Action Modal inside 430px frame */}
      {activeToolModal && (
        <PhoneFramePortal>
          {(inFrame) => (
            <div
              className={`${inFrame ? 'absolute inset-0' : 'fixed inset-0'} z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 font-prompt`}
              onClick={() => setActiveToolModal(null)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={activeToolModal.title}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[398px] bg-white rounded-[22px] p-4 border border-slate-900/12 shadow-2xl space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-900/[0.08]">
                  <div className="min-w-0">
                    <h3 className="text-sm font-black text-[#0F172A] leading-snug">
                      {activeToolModal.title}
                    </h3>
                    <span className="text-[11px] text-slate-500">
                      เวลาตอบกลับโดยประมาณ {activeToolModal.slaTime}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveToolModal(null)}
                    aria-label="ปิดหน้าต่าง"
                    className="w-9 h-9 rounded-full border border-slate-900/10 flex items-center justify-center text-slate-600 hover:border-[#FF1A1A] hover:text-[#FF1A1A] shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-[12px] text-slate-600 leading-relaxed">
                  {activeToolModal.description}
                </p>

                <div className="space-y-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                      รหัสงานหรือสัญญาที่พบปัญหา
                    </label>
                    <input
                      type="text"
                      value={contractRef}
                      onChange={(e) => setContractRef(e.target.value)}
                      placeholder="เช่น 2026-0891"
                      className="w-full min-h-[40px] text-xs px-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] focus:outline-none focus:border-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#0F172A] block mb-1">
                      เล่าปัญหาสั้นๆ
                    </label>
                    <textarea
                      value={issueNote}
                      onChange={(e) => setIssueNote(e.target.value)}
                      placeholder="อธิบายสิ่งที่เกิดขึ้นและอยากให้ช่วยอะไร..."
                      className="w-full text-xs p-3 rounded-xl border border-slate-900/15 bg-[#FAFAFB] text-[#0F172A] focus:outline-none focus:border-[#0F172A] resize-none h-20"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveToolModal(null)}
                    className="min-h-[42px] px-4 rounded-full bg-white border border-slate-900/15 text-slate-700 font-bold text-xs"
                  >
                    ยกเลิก
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      showNotice(`ส่งคำขอ "${activeToolModal.title}" แล้ว ระบบกำลังประสานงานผู้ดูแล`);
                      setActiveToolModal(null);
                    }}
                    className="flex-1 min-h-[42px] px-4 rounded-full bg-[#FF1A1A] hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>ส่งคำขอให้ช่วยดู</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </PhoneFramePortal>
      )}
    </div>
  );
};
