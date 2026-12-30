"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProposalActionButtons({ bountyId, proposalId }: { bountyId: string, proposalId: string }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const router = useRouter();

  const handleAction = async (action: 'APPROVE' | 'REJECT') => {
    setIsProcessing(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/bounties/${bountyId}/upgrade-proposal/${proposalId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      
      if (res.ok) {
        const data = await res.json();
        setNotice({
          kind: 'ok',
          text: action === 'APPROVE' ? 'อนุมัติสำเร็จ! กำลังเปิดหน้าโครงการ' : 'ปฏิเสธข้อเสนอแล้ว',
        });
        if (action === 'APPROVE' && data.projectId) {
          router.push(`/project/${data.projectId}`);
        } else {
          router.refresh();
        }
      } else {
        const data = await res.json();
        setNotice({ kind: 'err', text: data.error || 'เกิดข้อผิดพลาด' });
      }
    } catch {
      setNotice({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex gap-2">
        <button 
          onClick={() => handleAction('REJECT')}
          disabled={isProcessing}
          className="flex-1 py-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 transition disabled:opacity-50"
        >
          ปฏิเสธ (Reject)
        </button>
        <button 
          onClick={() => handleAction('APPROVE')}
          disabled={isProcessing}
          className="flex-[2] py-2.5 bg-brand-black text-white rounded-xl text-xs font-bold hover:bg-gray-900 transition shadow-sm disabled:opacity-50"
        >
          อนุมัติและแปลงเป็นโครงการ
        </button>
      </div>
      {notice && (
        <p role="status" className={`text-xs font-semibold ${notice.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'}`}>
          {notice.text}
        </p>
      )}
    </div>
  );
}
