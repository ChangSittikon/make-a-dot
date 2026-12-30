'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ResolveDisputeButton({ vaultId, directorId }: { vaultId: string, directorId: string }) {
  const [isResolving, setIsResolving] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const router = useRouter();

  const handleResolve = async (action: 'RELEASE' | 'REFUND') => {
    setIsResolving(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/escrow/${vaultId}/resolve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolvedById: directorId, action })
      });
      if (res.ok) {
        setNotice({ kind: 'ok', text: 'ชี้ขาดสำเร็จ' });
        router.refresh();
      } else {
        setNotice({ kind: 'err', text: 'เกิดข้อผิดพลาดในการชี้ขาด' });
      }
    } catch (e) {
      console.error(e);
      setNotice({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="w-full mt-2 space-y-1.5">
      <div className="flex gap-2 w-full">
        <button 
          onClick={() => handleResolve('RELEASE')}
          disabled={isResolving}
          className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-sm font-bold rounded-lg border border-emerald-500/20 transition-colors disabled:opacity-50"
        >
          ให้ผ่าน (Release)
        </button>
        <button 
          onClick={() => handleResolve('REFUND')}
          disabled={isResolving}
          className="flex-1 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 text-sm font-bold rounded-lg border border-red-500/20 transition-colors disabled:opacity-50"
        >
          คืนเงิน (Refund)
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
