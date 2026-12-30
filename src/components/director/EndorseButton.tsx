'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function EndorseButton({ projectId, directorId }: { projectId: string, directorId: string }) {
  const [isEndorsing, setIsEndorsing] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const router = useRouter();

  const handleEndorse = async () => {
    setIsEndorsing(true);
    setNotice(null);
    try {
      const res = await fetch(`/api/director/endorse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          directorId,
          projectId,
          message: 'โปรเจกต์นี้ผ่านการคัดกรองและได้รับการรับรองจากผม',
          isFeatured: true
        })
      });
      if (res.ok) {
        setNotice({ kind: 'ok', text: 'รับรองโปรเจกต์สำเร็จ' });
        router.refresh();
      } else {
        setNotice({ kind: 'err', text: 'เกิดข้อผิดพลาดในการรับรอง' });
      }
    } catch (e) {
      console.error(e);
      setNotice({ kind: 'err', text: 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้' });
    } finally {
      setIsEndorsing(false);
    }
  };

  return (
    <div className="w-full mt-2 space-y-1.5">
      <button 
        onClick={handleEndorse}
        disabled={isEndorsing}
        className="w-full py-2 bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-sm font-bold rounded-lg border border-blue-500/20 transition-colors disabled:opacity-50"
      >
        {isEndorsing ? 'กำลังรับรอง...' : 'ประทับตรารับรอง (Endorse)'}
      </button>
      {notice && (
        <p role="status" className={`text-xs font-semibold ${notice.kind === 'ok' ? 'text-[#059669]' : 'text-[#FF1A1A]'}`}>
          {notice.text}
        </p>
      )}
    </div>
  );
}
