'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { BottomTabBar } from '@/components/shared/BottomTabBar';
import ClientAuthButton from '@/components/ClientAuthButton';
import WalletBalanceCard from '@/components/wallet/WalletBalanceCard';
import MultiRailVaultDemoPanel from '@/components/wallet/MultiRailVaultDemoPanel';
import WalletEscrowRoomsCard from '@/components/wallet/WalletEscrowRoomsCard';
import WalletHistoryCard from '@/components/wallet/WalletHistoryCard';
import type { WalletGroupRoom, WalletTransaction } from '@/components/wallet/types';

export default function WalletPage() {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'ESCROW' | 'HISTORY'>('OVERVIEW');
  const [balanceThb, setBalanceThb] = useState<number | null>(null);
  const [lockedBalanceThb, setLockedBalanceThb] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [rooms, setRooms] = useState<WalletGroupRoom[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isToppingUp, setIsToppingUp] = useState<boolean>(false);

  const loadWalletAndEscrow = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await fetch('/api/production/escrow-group', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data?.success) {
        if (data.wallet) {
          setBalanceThb(data.wallet.balanceThb);
          setLockedBalanceThb(data.wallet.lockedBalanceThb);
          setTransactions(data.wallet.transactions || []);
        }
        if (Array.isArray(data.rooms)) setRooms(data.rooms);
      } else {
        setLoadError(data?.error || 'โหลดข้อมูลกระเป๋าเงินไม่สำเร็จ');
      }
    } catch {
      setLoadError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch('/api/production/escrow-group', { cache: 'no-store' })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!alive) return;
        if (ok && data?.success) {
          if (data.wallet) {
            setBalanceThb(data.wallet.balanceThb);
            setLockedBalanceThb(data.wallet.lockedBalanceThb);
            setTransactions(data.wallet.transactions || []);
          }
          if (Array.isArray(data.rooms)) setRooms(data.rooms);
          setLoadError(null);
        } else {
          setLoadError(data?.error || 'โหลดข้อมูลกระเป๋าเงินไม่สำเร็จ');
        }
      })
      .catch(() => {
        if (alive) setLoadError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const handleQuickTopUp = async (amountThb: number = 10000) => {
    try {
      setIsToppingUp(true);
      setLoadError(null);
      const res = await fetch('/api/production/escrow-group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'TOP_UP_WALLET', amountThb }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        await loadWalletAndEscrow();
      } else {
        setLoadError(data?.error || 'เติมเงินทดสอบไม่สำเร็จ');
      }
    } catch {
      setLoadError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้');
    } finally {
      setIsToppingUp(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#FAFAFB] font-prompt sm:py-10 text-[#0F172A]">
      <div className="w-full h-screen sm:w-[430px] sm:h-[900px] sm:rounded-[48px] sm:border-[14px] sm:border-black bg-[#FAFAFB] relative flex flex-col overflow-hidden shadow-2xl">
        <header className="px-4 py-3 flex items-center justify-between gap-2 text-xs font-medium text-slate-600 border-b border-slate-900/10 bg-white shrink-0">
          <div className="flex items-center gap-3 overflow-x-auto scrollable-content min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('OVERVIEW')}
              className={`min-h-[36px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'OVERVIEW'
                  ? 'text-[#0F172A] font-black border-[#FF1A1A]'
                  : 'border-transparent hover:text-[#0F172A]'
              }`}
            >
              ภาพรวม
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('ESCROW')}
              className={`min-h-[36px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'ESCROW'
                  ? 'text-[#0F172A] font-black border-[#FF1A1A]'
                  : 'border-transparent hover:text-[#0F172A]'
              }`}
            >
              ล็อตมัดจำ ({rooms.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('HISTORY')}
              className={`min-h-[36px] whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === 'HISTORY'
                  ? 'text-[#0F172A] font-black border-[#FF1A1A]'
                  : 'border-transparent hover:text-[#0F172A]'
              }`}
            >
              ประวัติ ({transactions.length})
            </button>
          </div>
          <ClientAuthButton compact />
        </header>

        <main className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5 pb-6 scrollable-content">
          <WalletBalanceCard
            balanceThb={balanceThb}
            lockedBalanceThb={lockedBalanceThb}
            loadError={loadError}
            isToppingUp={isToppingUp}
            onRetry={loadWalletAndEscrow}
            onTopUp={() => handleQuickTopUp(10000)}
            onSelectTab={(tab) => setActiveTab(tab)}
          />

          {(activeTab === 'OVERVIEW' || activeTab === 'ESCROW') && (
            <MultiRailVaultDemoPanel />
          )}

          {(activeTab === 'OVERVIEW' || activeTab === 'ESCROW') && (
            <WalletEscrowRoomsCard rooms={rooms} loading={loading} />
          )}

          {(activeTab === 'OVERVIEW' || activeTab === 'HISTORY') && (
            <WalletHistoryCard transactions={transactions} loading={loading} />
          )}
        </main>

        <BottomTabBar />
      </div>
    </div>
  );
}
