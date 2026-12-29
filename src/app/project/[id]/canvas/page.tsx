'use client';

import { useState, use, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import CanvasResourceModal, {
  type NewCanvasResource,
} from '@/components/project/CanvasResourceModal';
import {
  CanvasActionBar,
  CanvasSections,
  SPLIT_LABELS,
  type CanvasResourceItem,
} from '@/components/project/CanvasSections';

interface ProjectMemberItem {
  role: string;
  revSharePercentage: number;
  user?: { name?: string | null } | null;
}

interface ProjectDetailData {
  ownerId: string;
  title: string;
  members?: ProjectMemberItem[];
}

interface CanvasData {
  status: string;
  splitType: string;
  hasBreakeven: boolean;
  breakevenAmountSatang: number;
  smartSummary?: string | null;
  resources?: CanvasResourceItem[];
}

export default function CanvasPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();

  const [project, setProject] = useState<ProjectDetailData | null>(null);
  const [canvas, setCanvas] = useState<CanvasData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [splitType, setSplitType] = useState('REVENUE_SHARE');
  const [breakevenEnabled, setBreakevenEnabled] = useState(false);
  const [breakevenAmount, setBreakevenAmount] = useState('0');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSummaryDetail, setShowSummaryDetail] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [newResource, setNewResource] = useState<NewCanvasResource>({
    label: '',
    category: 'LABOR',
    value: '1000',
    icon: '',
  });

  useEffect(() => {
    let alive = true;
    Promise.all([fetch(`/api/projects/${id}`), fetch(`/api/projects/${id}/canvas`)])
      .then(async ([projectRes, canvasRes]) => {
        if (!alive) return;
        if (projectRes.ok) setProject(await projectRes.json());
        if (canvasRes.ok) {
          const canvasData = await canvasRes.json();
          setCanvas(canvasData);
          setSplitType(canvasData.splitType);
          setBreakevenEnabled(canvasData.hasBreakeven);
          setBreakevenAmount((canvasData.breakevenAmountSatang / 100).toString());
        }
      })
      .finally(() => {
        if (alive) setIsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  const handleAddResource = async () => {
    if (!newResource.label.trim()) {
      setFeedback('กรุณาระบุชื่อทรัพยากร เช่น ห้องอัด แรงงาน กล้อง');
      return;
    }
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/projects/${id}/canvas/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contributorId: project?.ownerId,
          label: newResource.label.trim(),
          category: newResource.category,
          icon: newResource.icon,
          equivalentValueSatang: (parseInt(newResource.value, 10) || 0) * 100,
        }),
      });
      if (res.ok) {
        setShowResourceModal(false);
        setNewResource({ label: '', category: 'LABOR', value: '1000', icon: '' });
        router.refresh();
      } else {
        setFeedback('บันทึกทรัพยากรไม่สำเร็จ กรุณาลองใหม่');
      }
    } catch {
      setFeedback('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveCanvas = async () => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/projects/${id}/canvas`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: canvas?.status || 'DRAFT',
          splitType,
          hasBreakeven: breakevenEnabled,
          breakevenAmountSatang: (parseInt(breakevenAmount, 10) || 0) * 100,
        }),
      });
      if (res.ok) {
        setHasUnsavedChanges(false);
        router.refresh();
      } else {
        setFeedback('บันทึกข้อตกลงไม่สำเร็จ');
      }
    } catch {
      setFeedback('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateCanvasStatus = async (newStatus: string) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/projects/${id}/canvas`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setCanvas(await res.json());
        router.refresh();
      } else {
        setFeedback('เปลี่ยนสถานะไม่สำเร็จ');
      }
    } catch {
      setFeedback('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    } finally {
      setIsSubmitting(false);
    }
  };

  const status = canvas?.status || 'DRAFT';
  const colors = ['#FF1A1A', '#0284C7', '#059669', '#D97706', '#0F172A'];
  const segments =
    project?.members?.map((m: ProjectMemberItem, idx: number) => ({
      label: m.user?.name || m.role,
      percentage: m.revSharePercentage / 100,
      color: colors[idx % colors.length],
    })) || [];
  const summaryText =
    canvas?.smartSummary ||
    `ข้อตกลงนี้ใช้รูปแบบ ${SPLIT_LABELS[splitType] || splitType}${
      breakevenEnabled
        ? ` โดยต้องคืนทุนตั้งต้น ฿${Number(breakevenAmount || 0).toLocaleString('th-TH')} ก่อนแบ่งกำไร`
        : ''
    }`;

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#FAFAFB] font-prompt sm:py-10 text-[#0F172A]">
      <div className="w-full h-screen sm:w-[430px] sm:h-[900px] sm:rounded-[48px] sm:border-[14px] sm:border-black bg-[#FAFAFB] relative flex flex-col overflow-hidden shadow-2xl">
        <header className="px-4 py-3 border-b border-slate-900/10 flex items-center gap-2.5 bg-white shrink-0">
          <Link
            href={`/project/${id}`}
            aria-label="กลับหน้าโปรเจกต์"
            className="w-9 h-9 rounded-full border border-slate-900/10 bg-white flex items-center justify-center text-slate-700 hover:border-[#FF1A1A] hover:text-[#FF1A1A] shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-base font-black text-[#0F172A] truncate">ข้อตกลงร่วม</h1>
            {project?.title && (
              <p className="text-[11px] text-slate-500 truncate">{project.title}</p>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5 pb-6 scrollable-content">
          {isLoading ? (
            <div className="rounded-[22px] bg-white border border-slate-900/10 p-8 text-center text-xs text-slate-500">
              กำลังโหลด...
            </div>
          ) : !project ? (
            <div className="rounded-[22px] bg-white border border-slate-900/10 p-8 text-center text-xs font-bold text-[#FF1A1A]">
              ไม่พบโปรเจกต์
            </div>
          ) : (
            <>
              {feedback && (
                <p className="px-1 text-xs font-semibold text-[#FF1A1A]">{feedback}</p>
              )}
              <CanvasSections
                splitType={splitType}
                isReadOnly={status === 'SIGNED'}
                segments={segments}
                resources={canvas?.resources || []}
                breakevenEnabled={breakevenEnabled}
                breakevenAmount={breakevenAmount}
                showSummaryDetail={showSummaryDetail}
                summaryText={summaryText}
                status={status}
                onSplitChange={(type) => {
                  setSplitType(type);
                  setHasUnsavedChanges(true);
                }}
                onOpenResourceModal={() => setShowResourceModal(true)}
                onBreakevenToggle={(enabled) => {
                  setBreakevenEnabled(enabled);
                  setHasUnsavedChanges(true);
                }}
                onBreakevenAmountChange={(val) => {
                  setBreakevenAmount(val);
                  setHasUnsavedChanges(true);
                }}
                onToggleSummary={() => setShowSummaryDetail((prev) => !prev)}
              />
            </>
          )}
        </main>

        {!isLoading && project && (
          <CanvasActionBar
            status={status}
            hasUnsavedChanges={hasUnsavedChanges}
            isSubmitting={isSubmitting}
            onSave={handleSaveCanvas}
            onUpdateStatus={updateCanvasStatus}
          />
        )}

        <CanvasResourceModal
          isOpen={showResourceModal}
          resource={newResource}
          isSubmitting={isSubmitting}
          onChange={setNewResource}
          onClose={() => setShowResourceModal(false)}
          onSave={handleAddResource}
        />
      </div>
    </div>
  );
}
