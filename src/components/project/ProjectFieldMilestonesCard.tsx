'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  Paperclip,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  FileText,
} from 'lucide-react';

interface EvidenceItem {
  id: string;
  kind: string;
  rail: string;
  fileName: string;
  fileUrl: string;
  note: string | null;
  witnessOtpCode: string | null;
  createdAt: string;
  uploadedBy?: { name: string | null };
}

interface DefectItem {
  id: string;
  title: string;
  locationNote: string | null;
  severity: string;
  status: string;
  resolutionNote: string | null;
  createdAt: string;
  reportedBy?: { name: string | null };
}

interface ApprovalItem {
  id: string;
  signerRole: string;
  rail: string;
  approvedAt: string;
  approver?: { name: string | null };
}

export interface ProjectMilestoneRecord {
  id: string;
  title: string;
  description: string | null;
  amountSatang: number;
  order: number;
  status: string;
  evidences?: EvidenceItem[];
  defects?: DefectItem[];
  approvals?: ApprovalItem[];
}

interface ProjectFieldMilestonesCardProps {
  escrowTotalSatang: number;
  releasedSatang: number;
  paymentMethod: string;
  milestones: ProjectMilestoneRecord[];
  onRefresh: () => Promise<void> | void;
}

const SEVERITY_OPTS = [
  { value: 'LOW', label: 'เล็กน้อย' },
  { value: 'MEDIUM', label: 'ปานกลาง' },
  { value: 'HIGH', label: 'สูง (ล็อกงวด)' },
  { value: 'CRITICAL', label: 'เร่งด่วน (ล็อกงวด)' },
] as const;

const RAIL_OPTS = [
  { value: 'BANK_TRANSFER', label: 'เงินโอนธนาคาร' },
  { value: 'FIELD_CASH', label: 'เงินสดมีพยานพื้นที่' },
  { value: 'USDT_SMART_VAULT', label: 'USDT Smart Vault' },
  { value: 'DOT_COIN', label: 'Dot Coin' },
] as const;

const ROLE_OPTS = [
  { value: 'OWNER', label: 'เจ้าของ' },
  { value: 'CONTRACTOR', label: 'ช่าง' },
  { value: 'DIRECTOR', label: 'ผู้ตรวจ' },
] as const;

export default function ProjectFieldMilestonesCard({
  escrowTotalSatang,
  releasedSatang,
  paymentMethod,
  milestones,
  onRefresh,
}: ProjectFieldMilestonesCardProps) {
  const [openId, setOpenId] = useState<string | null>(milestones[0]?.id ?? null);
  const [rail, setRail] = useState(paymentMethod === 'HYBRID_4_RAIL' ? 'BANK_TRANSFER' : paymentMethod);
  const [evidenceNote, setEvidenceNote] = useState('');
  const [witnessOtp, setWitnessOtp] = useState('');
  const [defectTitle, setDefectTitle] = useState('');
  const [defectLoc, setDefectLoc] = useState('');
  const [defectSeverity, setDefectSeverity] = useState('HIGH');
  const [signerRole, setSignerRole] = useState<'OWNER' | 'CONTRACTOR' | 'DIRECTOR'>('OWNER');
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const handleUpload = async (milestoneId: string, file: File | null) => {
    if (!file) return;
    setBusy(milestoneId);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('kind', rail === 'FIELD_CASH' ? 'CASH_WITNESS' : file.type === 'application/pdf' ? 'PDF' : 'PHOTO');
      fd.append('rail', rail);
      if (evidenceNote.trim()) fd.append('note', evidenceNote.trim());
      if (witnessOtp.trim()) fd.append('witnessOtpCode', witnessOtp.trim());
      const res = await fetch(`/api/milestones/${milestoneId}/evidence`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setMsg({ kind: 'err', text: data?.error || 'อัปโหลดหลักฐานไม่สำเร็จ' });
      } else {
        setEvidenceNote('');
        setWitnessOtp('');
        setMsg({ kind: 'ok', text: 'อัปโหลดหลักฐานลงฐานข้อมูลแล้ว' });
        await onRefresh();
      }
    } catch {
      setMsg({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setBusy(null);
    }
  };

  const handleAddDefect = async (milestoneId: string) => {
    if (!defectTitle.trim()) {
      setMsg({ kind: 'err', text: 'กรุณากรอกรายละเอียดจุดที่ต้องแก้ไข' });
      return;
    }
    setBusy(milestoneId);
    setMsg(null);
    try {
      const res = await fetch(`/api/milestones/${milestoneId}/defects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: defectTitle.trim(),
          locationNote: defectLoc.trim() || undefined,
          severity: defectSeverity,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setMsg({ kind: 'err', text: data?.error || 'บันทึกจุดแก้ไขไม่สำเร็จ' });
      } else {
        setDefectTitle('');
        setDefectLoc('');
        setMsg({ kind: 'ok', text: 'บันทึกจุดต้องแก้ไขเรียบร้อยแล้ว' });
        await onRefresh();
      }
    } catch {
      setMsg({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setBusy(null);
    }
  };

  const handleDefectStatus = async (milestoneId: string, defectId: string, status: 'FIXED' | 'VERIFIED' | 'OPEN') => {
    setBusy(milestoneId);
    setMsg(null);
    try {
      const res = await fetch(`/api/milestones/${milestoneId}/defects`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ defectId, status }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setMsg({ kind: 'err', text: data?.error || 'อัปเดตสถานะไม่สำเร็จ' });
      } else {
        setMsg({ kind: 'ok', text: 'อัปเดตสถานะจุดแก้ไขแล้ว' });
        await onRefresh();
      }
    } catch {
      setMsg({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setBusy(null);
    }
  };

  const handleApprove = async (milestoneId: string) => {
    setBusy(milestoneId);
    setMsg(null);
    try {
      const res = await fetch(`/api/milestones/${milestoneId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signerRole, rail }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        setMsg({ kind: 'err', text: data?.error || 'ลงนามอนุมัติไม่สำเร็จ' });
      } else {
        setMsg({
          kind: 'ok',
          text: data.releasedNow
            ? `ลงนามครบ ${data.approvalCount}/3 ฝ่าย — ปลดจ่ายงวดนี้แล้ว`
            : `ลงนามแล้ว (${data.approvalCount}/3 ฝ่าย)`,
        });
        await onRefresh();
      }
    } catch {
      setMsg({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <section
      aria-label="ตรวจรับงวดงาน หลักฐาน และจุดแก้ไข"
      className="rounded-[22px] bg-white border border-slate-900/10 p-4 text-[#0F172A] space-y-3"
    >
      <div className="pb-3 border-b border-slate-900/[0.07]">
        <div className="text-[10px] font-bold tracking-[0.12em] text-slate-500">
          คลังพักมูลค่า &amp; ตรวจรับหน้างาน
        </div>
        <h3 className="mt-0.5 text-[15px] font-black tracking-tight text-[#0F172A]">
          งวดงาน หลักฐาน และจุดต้องแก้ไข
        </h3>
        <div className="mt-2 flex items-baseline justify-between gap-2 text-xs tabular-nums">
          <span className="text-slate-500">
            ปลดจ่ายแล้ว <strong className="text-[#059669]">฿{Math.round(releasedSatang / 100).toLocaleString('th-TH')}</strong>
          </span>
          <span className="font-black text-[#0F172A]">
            รวม ฿{Math.round(escrowTotalSatang / 100).toLocaleString('th-TH')}
          </span>
        </div>
      </div>

      {msg && (
        <p className={`text-xs font-semibold ${msg.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'}`}>
          {msg.text}
        </p>
      )}

      <div className="divide-y divide-slate-900/[0.07]">
        {milestones.map((m) => {
          const isOpen = openId === m.id;
          const evidences = m.evidences ?? [];
          const defects = m.defects ?? [];
          const approvals = m.approvals ?? [];
          const openDefects = defects.filter((d) => d.status === 'OPEN').length;
          const isReleased = m.status === 'RELEASED' || m.status === 'APPROVED';

          return (
            <div key={m.id} className="py-2.5">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : m.id)}
                className="w-full min-h-[40px] flex items-start justify-between gap-2 text-left"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[#0F172A] leading-snug break-words">
                    {m.title}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] tabular-nums text-slate-500">
                    <span>฿{Math.round(m.amountSatang / 100).toLocaleString('th-TH')}</span>
                    <span>หลักฐาน {evidences.length}</span>
                    {openDefects > 0 && (
                      <span className="text-[#D97706] font-bold">แก้ค้าง {openDefects}</span>
                    )}
                    <span className={isReleased ? 'text-[#059669] font-bold' : 'text-[#0284C7] font-semibold'}>
                      {isReleased ? 'ปลดจ่ายแล้ว' : `ลงนาม ${approvals.length}/3`}
                    </span>
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 mt-0.5 transition-transform ${
                    isOpen ? 'rotate-180 text-[#FF1A1A]' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="pt-3 pb-1 space-y-4 text-xs">
                  {/* Evidence upload */}
                  <div className="space-y-2">
                    <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-[#0284C7]" />
                      <span>หลักฐานรูปภาพหรือ PDF</span>
                    </div>
                    <select
                      aria-label="ช่องทางหลักฐาน"
                      value={rail}
                      onChange={(e) => setRail(e.target.value)}
                      className="w-full min-h-[38px] bg-transparent border-b border-slate-900/20 text-xs font-semibold outline-none"
                    >
                      {RAIL_OPTS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={evidenceNote}
                      onChange={(e) => setEvidenceNote(e.target.value)}
                      placeholder="หมายเหตุหลักฐาน เช่น รูปเทคาน / สลิปโอน / เลขธุรกรรม"
                      className="w-full min-h-[36px] bg-transparent border-b border-slate-900/20 text-xs outline-none"
                    />
                    {rail === 'FIELD_CASH' && (
                      <input
                        type="text"
                        value={witnessOtp}
                        onChange={(e) => setWitnessOtp(e.target.value)}
                        placeholder="รหัสยืนยันพยานหน้างาน (OTP)"
                        className="w-full min-h-[36px] bg-transparent border-b border-slate-900/20 text-xs outline-none"
                      />
                    )}
                    <label className="w-full min-h-[40px] rounded-full border border-slate-900/20 hover:border-[#0284C7] text-xs font-bold text-[#0F172A] flex items-center justify-center gap-1.5 cursor-pointer">
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>{busy === m.id ? 'กำลังอัปโหลด...' : 'แนบรูปหน้างานหรือ PDF (สูงสุด 8 MB)'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,application/pdf"
                        className="hidden"
                        disabled={busy === m.id}
                        onChange={(e) => {
                          handleUpload(m.id, e.target.files?.[0] ?? null);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {evidences.length > 0 && (
                      <div className="divide-y divide-slate-900/[0.06]">
                        {evidences.map((ev) => (
                          <div key={ev.id} className="py-1.5 flex items-center justify-between gap-2 text-[11px]">
                            <a
                              href={ev.fileUrl || '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="min-w-0 flex items-center gap-1.5 text-[#0284C7] hover:underline truncate"
                            >
                              <FileText className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{ev.fileName}</span>
                            </a>
                            <span className="text-slate-500 shrink-0">{ev.kind}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Defect / Punch List */}
                  <div className="pt-3 border-t border-slate-900/[0.07] space-y-2">
                    <div className="font-bold text-[#0F172A] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                      <span>รายการจุดต้องแก้ไข ({defects.length})</span>
                    </div>
                    <input
                      type="text"
                      value={defectTitle}
                      onChange={(e) => setDefectTitle(e.target.value)}
                      placeholder="เช่น ผนังห้องน้ำชั้น 2 รอยร้าวแนวดิ่ง"
                      className="w-full min-h-[36px] bg-transparent border-b border-slate-900/20 text-xs outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={defectLoc}
                        onChange={(e) => setDefectLoc(e.target.value)}
                        placeholder="ตำแหน่ง/ห้อง"
                        className="min-h-[36px] bg-transparent border-b border-slate-900/20 text-xs outline-none"
                      />
                      <select
                        aria-label="ระดับความสำคัญ"
                        value={defectSeverity}
                        onChange={(e) => setDefectSeverity(e.target.value)}
                        className="min-h-[36px] bg-transparent border-b border-slate-900/20 text-xs outline-none"
                      >
                        {SEVERITY_OPTS.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      disabled={busy === m.id}
                      onClick={() => handleAddDefect(m.id)}
                      className="w-full min-h-[38px] rounded-full border border-slate-900/20 text-xs font-bold text-[#0F172A] hover:border-[#D97706] hover:text-[#D97706]"
                    >
                      บันทึกจุดต้องแก้ไข
                    </button>
                    {defects.length > 0 && (
                      <div className="divide-y divide-slate-900/[0.06]">
                        {defects.map((d) => (
                          <div key={d.id} className="py-2 flex items-start justify-between gap-2 text-[11px]">
                            <div className="min-w-0 flex-1">
                              <div className="font-semibold text-[#0F172A] break-words">{d.title}</div>
                              <div className="text-slate-500">
                                {d.locationNote ? `${d.locationNote} · ` : ''}
                                {d.severity} · {d.status === 'OPEN' ? 'รอแก้' : d.status === 'FIXED' ? 'แก้แล้ว' : 'ตรวจผ่าน'}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={busy === m.id}
                              onClick={() =>
                                handleDefectStatus(
                                  m.id,
                                  d.id,
                                  d.status === 'OPEN' ? 'FIXED' : d.status === 'FIXED' ? 'VERIFIED' : 'OPEN'
                                )
                              }
                              className="min-h-[36px] px-2.5 text-[11px] font-bold text-[#059669] hover:underline shrink-0"
                            >
                              {d.status === 'OPEN' ? 'แก้แล้ว' : d.status === 'FIXED' ? 'ยืนยันผ่าน' : 'เปิดใหม่'}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 2-of-3 Milestone Approval */}
                  <div className="pt-3 border-t border-slate-900/[0.07] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0F172A] flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-[#0284C7]" />
                        <span>ลงนามปลดจ่าย 2 ใน 3</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {ROLE_OPTS.map((r) => (
                          <button
                            key={r.value}
                            type="button"
                            onClick={() => setSignerRole(r.value)}
                            className={`min-h-[36px] text-[11px] border-b-2 ${
                              signerRole === r.value
                                ? 'border-[#FF1A1A] font-black text-[#0F172A]'
                                : 'border-transparent text-slate-500'
                            }`}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy === m.id || isReleased}
                      onClick={() => handleApprove(m.id)}
                      className="w-full min-h-[40px] rounded-full bg-[#FF1A1A] text-white text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-55"
                    >
                      {isReleased ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>ปลดจ่ายครบแล้ว</span>
                        </>
                      ) : (
                        <span>ลงนามอนุมัติงวดนี้ ({approvals.length}/3)</span>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
