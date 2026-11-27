'use client';

import React from 'react';
import Link from 'next/link';

export interface BountyItem {
  id: string;
  title?: string;
  rawDescription?: string;
  status?: string;
  bountyPrizeSatang: number;
  deepAttributes?: string | object;
  occupation?: { name: string };
  requester?: {
    image?: string | null;
  };
}

interface BountyListTabProps {
  bounties: BountyItem[];
  onShare: (bounty: BountyItem) => void;
}

const getStatusDisplay = (status: string) => {
  switch (status) {
    case 'OPEN':
    case 'HOT_MISSION':
      return { text: 'HOT_MISSION', color: 'text-brand-red', dot: 'bg-brand-red animate-pulse', bg: 'bg-red-50', border: 'border-red-100' };
    case 'NEGOTIATING':
      return { text: 'กำลังเจรจา', color: 'text-amber-700', dot: 'bg-amber-500 animate-pulse', bg: 'bg-amber-50', border: 'border-amber-200' };
    case 'MATCHING':
      return { text: 'จับคู่ทีม', color: 'text-indigo-600', dot: 'bg-indigo-500 animate-pulse', bg: 'bg-indigo-50', border: 'border-indigo-100' };
    case 'DRAFT':
      return { text: 'DRAFT', color: 'text-gray-500', dot: 'bg-gray-400', bg: 'bg-gray-50', border: 'border-gray-100' };
    case 'SIMULATION':
      return { text: 'SIMULATION', color: 'text-purple-600', dot: 'bg-purple-500', bg: 'bg-purple-50', border: 'border-purple-100' };
    case 'ACTIVE':
      return { text: 'ACTIVE', color: 'text-blue-600', dot: 'bg-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' };
    case 'COMPLETED':
      return { text: 'COMPLETED', color: 'text-emerald-600', dot: 'bg-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' };
    default:
      return { text: status || 'OPEN', color: 'text-gray-600', dot: 'bg-gray-400', bg: 'bg-gray-50', border: 'border-gray-200' };
  }
};

export const BountyListTab: React.FC<BountyListTabProps> = ({ bounties, onShare }) => {
  if (bounties.length === 0) {
    return (
      <div className="bg-white rounded-[20px] p-8 text-center shadow-sm border border-transparent">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fa-solid fa-box-open text-2xl text-gray-300"></i>
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">ยังไม่มีปัญหาในระบบ</h3>
        <p className="text-xs text-gray-500 mb-5">เป็นคนแรกที่แจ้งปัญหา เพื่อหาคนเก่งไปช่วยแก้สิ!</p>
        <Link href="/profile/bounty/create" className="text-brand-red font-medium hover:underline text-sm">
          สร้าง Quest ตอนนี้ <i className="fa-solid fa-arrow-right ml-1"></i>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-3 grid-cols-1 pb-10">
      {bounties.map((bounty) => {
        const statusInfo = getStatusDisplay(bounty.status || 'OPEN');
        let scoutRewardText: string | null = null;
        if (bounty.deepAttributes) {
          try {
            const parsed = typeof bounty.deepAttributes === 'string' ? JSON.parse(bounty.deepAttributes) : bounty.deepAttributes;
            if (parsed?.scoutReward) scoutRewardText = parsed.scoutReward;
          } catch {}
        }
        return (
          <div key={bounty.id} className="bg-white rounded-2xl p-4 shadow-sm border border-transparent hover:border-gray-50 transition group flex flex-col h-full">
            <div className="flex justify-between items-start mb-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className={`inline-flex items-center gap-1.5 ${statusInfo.bg} ${statusInfo.color} text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider border ${statusInfo.border}`}>
                  <span className={`w-1.5 h-1.5 ${statusInfo.dot} rounded-full`}></span>
                  {statusInfo.text}
                </span>
                {scoutRewardText && (
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200/90 text-[9px] font-bold px-2 py-0.5 rounded-full shadow-2xs">
                    <span>📢 ชี้เป้า:</span>
                    <span className="text-brand-red font-black">{scoutRewardText}</span>
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-gray-900 leading-none">
                  {bounty.bountyPrizeSatang > 0 
                    ? `฿${(bounty.bountyPrizeSatang / 100).toLocaleString()}` 
                    : 'รอเจรจา'}
                </p>
                <p className="text-[9px] text-gray-500 font-medium uppercase tracking-wide mt-0.5">ค่าตอบแทน</p>
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-sm font-bold text-gray-900 mb-1.5 line-clamp-2 leading-snug">
                {bounty.rawDescription || bounty.title || 'ไม่ได้ระบุรายละเอียดปัญหา'}
              </h3>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {bounty.occupation && (
                  <span className="bg-gray-50 text-gray-600 text-[10px] px-2 py-1 rounded-md font-medium border border-gray-100">
                    <i className="fa-solid fa-briefcase mr-1 text-gray-400"></i> {bounty.occupation.name}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-2 pt-3 border-t border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center overflow-hidden">
                  {bounty.requester?.image ? (
                    <img src={bounty.requester.image} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <i className="fa-solid fa-user text-gray-400 text-[10px]"></i>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onShare(bounty)}
                  className="bg-gray-50 hover:bg-gray-100 active:scale-95 text-gray-700 text-[10px] px-3 py-1.5 rounded-full font-bold border border-gray-200 transition flex items-center gap-1 cursor-pointer"
                  title="แชร์เพื่อชี้เป้า (Auto-Copy พร้อมรหัสแนะนำ)"
                >
                  <i className="fa-solid fa-share-nodes text-brand-red text-xs"></i>
                  <span>แชร์</span>
                </button>
                <Link 
                  href={`/profile/bounty/${bounty.id}`} 
                  className="bg-brand-red text-white text-[10px] px-4 py-1.5 rounded-full font-bold hover:bg-red-700 transition shadow-sm shadow-red-200"
                >
                  รับงาน (เจรจา)
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};