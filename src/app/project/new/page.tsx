'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  PenTool,
  Megaphone,
  Coins,
  Clock,
  Handshake,
  Lightbulb,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { BottomTabBar } from '@/components/shared/BottomTabBar';
import {
  NewProjectStepResult,
  type MissingDotRecommendation,
  type SavedDraftProject,
} from '@/components/project/NewProjectStepResult';

const KNOWN_DOT_OPTIONS = [
  {
    id: 'dev',
    name: 'เขียนระบบ',
    Icon: Code2,
    missingTitle: 'ผู้เชี่ยวชาญสายเทคนิค',
    missingDesc: 'ช่วยวางโครงสร้างระบบและฐานข้อมูลให้ใช้งานได้จริงอย่างปลอดภัย',
  },
  {
    id: 'design',
    name: 'ออกแบบ',
    Icon: PenTool,
    missingTitle: 'นักออกแบบประสบการณ์ใช้งาน',
    missingDesc: 'ช่วยจัดหน้าจอและขั้นตอนใช้งานให้คนทั่วไปเข้าใจง่ายตั้งแต่รุ่นแรก',
  },
  {
    id: 'marketing',
    name: 'การตลาด',
    Icon: Megaphone,
    missingTitle: 'ผู้วางแผนการตลาดและลูกค้า',
    missingDesc: 'ช่วยทดสอบกลุ่มเป้าหมายและวางช่องทางสร้างรายได้จริง',
  },
  {
    id: 'capital',
    name: 'เงินทุน',
    Icon: Coins,
    missingTitle: 'พาร์ทเนอร์ร่วมทุนและคลังงวดงาน',
    missingDesc: 'ช่วยวางแผนต้นทุนตั้งต้นและแบ่งงวดจ่ายผ่านระบบพักมูลค่า',
  },
  {
    id: 'time',
    name: 'เวลาเต็มที่',
    Icon: Clock,
    missingTitle: 'ผู้ประสานงานลงมือทำหลัก',
    missingDesc: 'ช่วยขับเคลื่อนงานรายสัปดาห์และติดตามส่งมอบให้เสร็จตามแผน',
  },
  {
    id: 'connection',
    name: 'เครือข่าย',
    Icon: Handshake,
    missingTitle: 'ผู้เปิดตลาดและคู่ค้าในวงการ',
    missingDesc: 'ช่วยเชื่อมซัพพลายเออร์ พื้นที่ และพันธมิตรที่เกี่ยวข้อง',
  },
] as const;

const STEP_LABELS = ['ไอเดีย', 'สิ่งที่มี', 'จุดที่ขาด'] as const;

interface IndustryOption {
  id: string;
  name: string;
}

export default function ProjectBuilder() {
  const [step, setStep] = useState(1);
  const [idea, setIdea] = useState('');
  const [industries, setIndustries] = useState<IndustryOption[]>([]);
  const [industryId, setIndustryId] = useState('');
  const [knownDots, setKnownDots] = useState<string[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showDeepDetail, setShowDeepDetail] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedProject, setSavedProject] = useState<SavedDraftProject | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [requiresSignIn, setRequiresSignIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/industries')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        const list = data
          .filter((item): item is IndustryOption => Boolean(item && item.id && item.name))
          .map((item) => ({ id: item.id, name: item.name }));
        setIndustries(list);
        if (list.length > 0) {
          setIndustryId((prev) => prev || list[0].id);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const recommendations = useMemo<MissingDotRecommendation[]>(() => {
    const missing = KNOWN_DOT_OPTIONS.filter((opt) => !knownDots.includes(opt.id));
    if (missing.length === 0) {
      return [
        {
          id: 'director-review',
          title: 'ผู้อำนวยการวงการที่ปรึกษา',
          desc: 'คุณมีองค์ประกอบครบแล้ว แนะนำให้ขอคำรับรองความเสี่ยงและแผนขยายผลก่อนเปิดจริง',
          tag: 'แนะนำเพิ่ม',
          tagTone: 'emerald',
        },
        {
          id: 'escrow-structure',
          title: 'กติกาแบ่งสัดส่วนและงวดงาน',
          desc: 'บันทึกฉบับร่างแล้วตั้งกระดาน Collaboration Canvas เพื่อล็อกกติกาทีมให้ชัดเจน',
          tag: 'พร้อมตั้งค่า',
          tagTone: 'emerald',
        },
      ];
    }

    return missing.slice(0, 2).map((opt, idx) => ({
      id: opt.id,
      title: opt.missingTitle,
      desc: opt.missingDesc,
      tag: idx === 0 ? 'ยังขาด' : 'แนะนำเพิ่ม',
      tagTone: idx === 0 ? 'amber' : 'emerald',
    }));
  }, [knownDots]);

  const knownLabels = useMemo(
    () =>
      KNOWN_DOT_OPTIONS.filter((opt) => knownDots.includes(opt.id)).map((opt) => opt.name),
    [knownDots]
  );

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setDraftError(null);
    setRequiresSignIn(false);
    setSavedProject(null);
    window.setTimeout(() => {
      setIsAnalyzing(false);
      setStep(3);
    }, 350);
  };

  const toggleDot = (dot: string) => {
    setSavedProject(null);
    setKnownDots((prev) =>
      prev.includes(dot) ? prev.filter((d) => d !== dot) : [...prev, dot]
    );
  };

  const handleSaveDraft = async () => {
    const trimmed = idea.trim();
    if (!trimmed) {
      setDraftError('กรุณากรอกรายละเอียดไอเดียก่อนบันทึก');
      return;
    }

    setIsSaving(true);
    setDraftError(null);
    setRequiresSignIn(false);

    try {
      const firstLine = trimmed.split(/\r?\n/)[0].trim();
      const title = firstLine.length > 80 ? `${firstLine.slice(0, 77)}...` : firstLine;
      const missingIds = KNOWN_DOT_OPTIONS.filter((o) => !knownDots.includes(o.id)).map(
        (o) => o.id
      );

      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description: trimmed,
          industryId: industryId || undefined,
          status: 'DRAFT',
          projectBlueprint: JSON.stringify({
            idea: trimmed,
            knownDots,
            missingDots: missingIds,
            createdVia: 'project_new_wizard',
          }),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setRequiresSignIn(true);
        setDraftError('กรุณาเข้าสู่ระบบก่อนบันทึกฉบับร่างลงฐานข้อมูล');
        return;
      }
      if (!res.ok || !data?.id) {
        setDraftError(
          typeof data?.error === 'string'
            ? data.error
            : 'ไม่สามารถบันทึกฉบับร่างได้ กรุณาลองใหม่อีกครั้ง'
        );
        return;
      }

      setSavedProject({
        id: data.id,
        title: data.title || title,
        industryName: data.industry?.name,
      });
    } catch {
      setDraftError('เชื่อมต่อระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#FAFAFB] font-prompt sm:py-10 text-[#0F172A]">
      <div className="w-full h-screen sm:w-[430px] sm:h-[900px] sm:rounded-[48px] sm:border-[14px] sm:border-black bg-[#FAFAFB] relative flex flex-col overflow-hidden shadow-2xl">
        <header className="px-4 py-3 bg-white border-b border-slate-900/10 flex items-center gap-2.5 shrink-0">
          <Link
            href="/ecosystem?subtab=universal&section=project"
            aria-label="กลับไปประตูโปรเจกต์ที่หน้าเชื่อมดอท"
            className="w-9 h-9 rounded-full border border-slate-900/10 bg-white flex items-center justify-center text-slate-700 hover:border-[#FF1A1A] hover:text-[#FF1A1A] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
              เริ่มโปรเจกต์ใหม่
            </div>
            <h1 className="text-base font-black tracking-tight text-[#0F172A] truncate">
              จัดไอเดียและหาจุดที่ขาด
            </h1>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3.5 pb-6 scrollable-content">
          <div className="px-1 flex items-center gap-2">
            {STEP_LABELS.map((label, idx) => {
              const num = idx + 1;
              const active = step >= num;
              return (
                <React.Fragment key={label}>
                  <button
                    type="button"
                    disabled={num > step}
                    onClick={() => setStep(num)}
                    className="flex items-center gap-1.5 min-h-[36px] shrink-0 disabled:cursor-default"
                  >
                    <span
                      className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center tabular-nums transition-colors ${
                        active
                          ? 'bg-[#FF1A1A] text-white'
                          : 'bg-white border border-slate-900/15 text-slate-500'
                      }`}
                    >
                      {num}
                    </span>
                    <span
                      className={`text-xs ${
                        active ? 'font-bold text-[#0F172A]' : 'font-medium text-slate-500'
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                  {idx < STEP_LABELS.length - 1 && (
                    <div
                      className={`flex-1 h-[2px] rounded-full ${
                        step > num ? 'bg-[#FF1A1A]' : 'bg-slate-900/10'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <section className="rounded-[22px] bg-white border border-slate-900/10 p-4 space-y-4">
            {step === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-start gap-2.5">
                  <Lightbulb className="w-5 h-5 text-[#FF1A1A] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-[15px] font-black text-[#0F172A]">
                      โปรเจกต์ของคุณอยากทำอะไร
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      เขียนสั้นๆ เพื่อช่วยจัดทีมและบันทึกฉบับร่าง
                    </p>
                  </div>
                </div>

                <textarea
                  value={idea}
                  onChange={(e) => {
                    setIdea(e.target.value);
                    setSavedProject(null);
                  }}
                  placeholder="เช่น อยากทำแอปช่วยดูแลสัตว์จรจัด โดยให้คนถ่ายรูปแจ้งพิกัดได้ง่าย"
                  className="w-full h-36 p-3.5 rounded-2xl bg-[#FAFAFB] border border-slate-900/10 focus:border-[#FF1A1A] outline-none resize-none text-sm text-[#0F172A] placeholder:text-slate-400"
                />

                {industries.length > 0 && (
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-slate-500">
                      หมวดอุตสาหกรรม
                    </span>
                    <select
                      value={industryId}
                      onChange={(e) => setIndustryId(e.target.value)}
                      className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAFAFB] border border-slate-900/10 text-xs font-semibold text-[#0F172A] focus:border-[#FF1A1A] outline-none"
                    >
                      {industries.map((ind) => (
                        <option key={ind.id} value={ind.id}>
                          {ind.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <button
                  type="button"
                  disabled={!idea.trim()}
                  onClick={() => setStep(2)}
                  className="w-full min-h-[44px] px-5 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>ถัดไป</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <div>
                  <h2 className="text-[15px] font-black text-[#0F172A]">
                    ตอนนี้คุณมีอะไรอยู่แล้วบ้าง
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    เลือกได้มากกว่า 1 ข้อเพื่อดูจุดที่ควรหาเพิ่ม
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {KNOWN_DOT_OPTIONS.map(({ id, name, Icon }) => {
                    const selected = knownDots.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleDot(id)}
                        className={`min-h-[76px] p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-colors ${
                          selected
                            ? 'border-[#FF1A1A] bg-white text-[#0F172A] ring-1 ring-[#FF1A1A]'
                            : 'border-slate-900/10 bg-[#FAFAFB] text-slate-600 hover:border-slate-900/30'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${selected ? 'text-[#FF1A1A]' : 'text-slate-500'}`} />
                        <span className="text-xs font-bold">{name}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[44px] px-4 rounded-full border border-slate-900/15 bg-white text-xs font-bold text-slate-700 shrink-0"
                  >
                    ย้อนกลับ
                  </button>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="flex-1 min-h-[44px] px-4 rounded-full bg-[#FF1A1A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-70"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>กำลังวิเคราะห์...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>หาจุดที่ยังขาด</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <NewProjectStepResult
                recommendations={recommendations}
                knownLabels={knownLabels}
                showDeepDetail={showDeepDetail}
                isSaving={isSaving}
                savedProject={savedProject}
                draftError={draftError}
                requiresSignIn={requiresSignIn}
                onToggleDeepDetail={() => setShowDeepDetail((prev) => !prev)}
                onBack={() => {
                  if (savedProject) {
                    setIdea('');
                    setKnownDots([]);
                    setSavedProject(null);
                    setDraftError(null);
                    setStep(1);
                  } else {
                    setStep(2);
                  }
                }}
                onSaveDraft={handleSaveDraft}
              />
            )}
          </section>
        </main>

        <BottomTabBar />
      </div>
    </div>
  );
}
