'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { BottomTabBar } from '@/components/shared/BottomTabBar';
import ClientAuthButton from '@/components/ClientAuthButton';
import { ExpertDemandMonitoringView } from '@/components/ecosystem/ExpertDemandMonitoringView';
import { BountyListTab, BountyItem } from '@/components/board/BountyListTab';
import { ProjectListTab, ProjectItem } from '@/components/board/ProjectListTab';

type TabType = 'DEMAND' | 'BOUNTY' | 'PROJECT';

function BoardContent() {
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get('tab') as TabType) || 'DEMAND';
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  useEffect(() => {
    const tab = searchParams.get('tab') as TabType;
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const [bounties, setBounties] = useState<BountyItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((data) => {
        if (data?.user?.id) setCurrentUserId(data.user.id);
      })
      .catch(() => {});
  }, []);

  const handleShareBounty = async (bounty: BountyItem) => {
    const origin = typeof window !== 'undefined' && window.location?.origin 
      ? window.location.origin 
      : 'http://localhost:3000';

    const targetUrl = `${origin}/profile/bounty/${bounty.id}${currentUserId ? `?ref=${encodeURIComponent(currentUserId)}` : ''}`;

    let scoutText: string | null = null;
    if (bounty.deepAttributes) {
      try {
        const parsed = typeof bounty.deepAttributes === 'string' ? JSON.parse(bounty.deepAttributes) : bounty.deepAttributes;
        if (parsed?.scoutReward) scoutText = parsed.scoutReward;
      } catch {}
    }

    const prize = bounty.bountyPrizeSatang > 0 
      ? `฿${(bounty.bountyPrizeSatang / 100).toLocaleString()}` 
      : 'ตามตกลง';
    const scoutLine = scoutText ? `\n📢 ค่าชี้เป้า (ผู้ช่วยแชร์/แนะนำ): ${scoutText}` : '';
    const desc = bounty.rawDescription || bounty.title || 'ภารกิจด่วน';

    const shareCaption = `🚨 ภารกิจด่วนจาก MAKE A DOT\n🎯 ปัญหา: ${desc}\n💰 ค่าตอบแทน: ${prize}${scoutLine}\n👉 รับงานหรือชี้เป้าคนช่วยได้ที่:\n${targetUrl}`;

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareCaption);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = shareCaption;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setToastMessage(currentUserId 
        ? '📋 คัดลอกข้อความแชร์พร้อมรหัสชี้เป้าของคุณแล้ว!' 
        : '📋 คัดลอกข้อความแชร์แล้ว!'
      );
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  useEffect(() => {
    async function fetchData() {
      if (activeTab === 'DEMAND') return;
      setLoading(true);
      try {
        if (activeTab === 'BOUNTY') {
          const res = await fetch('/api/bounties', { cache: 'no-store' });
          const data = await res.json();
          if (data.success) {
            setBounties(data.bounties);
          }
        } else if (activeTab === 'PROJECT') {
          const res = await fetch('/api/projects', { cache: 'no-store' });
          const data = await res.json();
          if (data.success && data.projects) {
            setProjects(data.projects);
          } else if (Array.isArray(data)) {
            setProjects(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [activeTab]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 font-prompt sm:py-10">
      <div className="w-full h-screen sm:w-[430px] sm:h-[900px] sm:rounded-[48px] sm:border-[14px] sm:border-black bg-[#fdfdfd] relative flex flex-col overflow-hidden shadow-2xl">
        {/* Toast Alert Feedback */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900/95 text-white text-xs px-4 py-2 rounded-full shadow-lg backdrop-blur-sm flex items-center gap-2 pointer-events-none transition-all">
            <i className="fa-solid fa-circle-check text-emerald-400 text-xs"></i>
            <span>{toastMessage}</span>
          </div>
        )}

        <main className="flex-1 overflow-y-auto hide-scrollbar px-3 sm:px-4 pt-4 pb-24">
          <div className="mx-auto">
            {/* Search, Filter & Auth */}
            <div className="mb-4 sm:mb-5 flex items-center bg-white border border-gray-100 rounded-full p-1 pl-4 shadow-sm">
              <i className="fa-solid fa-search text-gray-400"></i>
              <input 
                type="text" 
                placeholder={
                  activeTab === 'DEMAND'
                    ? 'ค้นหาดีมานด์ อาชีพ ทักษะ...'
                    : activeTab === 'BOUNTY'
                    ? 'ค้นหาเควสต์ อาชีพ ทักษะ...'
                    : 'ค้นหาโปรเจกต์ หาคนร่วมทีม...'
                } 
                className="flex-1 bg-transparent px-3 text-sm focus:outline-none"
              />
              <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition">
                <i className="fa-solid fa-sliders"></i>
              </button>
              <div className="ml-1 shrink-0">
                <ClientAuthButton compact />
              </div>
            </div>

            {/* Swiss Pills Tab Bar - Clean Text, Zero AI Slop */}
            <div className="bg-[#F1F5F9] dark:bg-[#1E293B] p-1 rounded-xl flex items-center mb-5 border border-[#E2E8F0] dark:border-gray-800 shadow-2xs">
              <button
                onClick={() => setActiveTab('DEMAND')}
                className={`flex-1 py-2 text-xs sm:text-sm font-extrabold rounded-lg transition-all text-center tracking-tight ${
                  activeTab === 'DEMAND'
                    ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                มอนิเตอร์
              </button>
              <button
                onClick={() => setActiveTab('BOUNTY')}
                className={`flex-1 py-2 text-xs sm:text-sm font-extrabold rounded-lg transition-all text-center tracking-tight ${
                  activeTab === 'BOUNTY'
                    ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                ภารกิจปัญหา
              </button>
              <button
                onClick={() => setActiveTab('PROJECT')}
                className={`flex-1 py-2 text-xs sm:text-sm font-extrabold rounded-lg transition-all text-center tracking-tight ${
                  activeTab === 'PROJECT'
                    ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-white shadow-xs border border-slate-200/80 dark:border-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent'
                }`}
              >
                โปรเจกต์
              </button>
            </div>

            {/* Content Display */}
            {activeTab === 'DEMAND' && (
              <ExpertDemandMonitoringView />
            )}

            {activeTab !== 'DEMAND' && loading && (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <i className="fa-solid fa-circle-notch fa-spin text-4xl mb-4 text-gray-300"></i>
                <p>กำลังโหลดข้อมูล...</p>
              </div>
            )}

            {activeTab === 'BOUNTY' && !loading && (
              <BountyListTab bounties={bounties} onShare={handleShareBounty} />
            )}

            {activeTab === 'PROJECT' && !loading && (
              <ProjectListTab projects={projects} />
            )}
          </div>
        </main>
        <BottomTabBar />
      </div>
    </div>
  );
}

export default function UnifiedBoardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>}>
      <BoardContent />
    </Suspense>
  );
}