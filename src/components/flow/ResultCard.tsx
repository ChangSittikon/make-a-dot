"use client";
import { motion } from "framer-motion";
import Link from "next/link";

interface ResultCardProps {
  name: string;
  tags: string;
  avatarUrl?: string;
  verified?: boolean;
  href?: string;
  index: number; // for cascade delay
}

export function ResultCard({
  name,
  tags,
  avatarUrl,
  verified = false,
  href = "/board",
  index,
}: ResultCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        ease: [0.32, 0.72, 0, 1],
        delay: index * 0.1,
      }}
      className="bg-white dark:bg-[#1e2329] border border-slate-900/10 dark:border-gray-800 rounded-[14px] p-2.5 flex items-center justify-between gap-2 hover:border-slate-900/25 dark:hover:border-gray-700 transition-colors"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {avatarUrl ? (
          <img src={avatarUrl} className="w-9 h-9 rounded-full object-cover shrink-0" alt={name} />
        ) : (
          <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 text-xs shrink-0">
            <i className="fa-regular fa-user" />
          </div>
        )}
        <div className="flex flex-col min-w-0">
          <span className="text-[13px] font-bold text-[#0F172A] dark:text-white leading-tight flex items-center gap-1 truncate">
            <span className="truncate">{name}</span>
            {verified && <i className="fa-solid fa-circle-check text-[#059669] text-[10px] shrink-0" />}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-gray-400 leading-tight truncate mt-0.5">{tags}</span>
        </div>
      </div>
      <Link
        href={href}
        aria-label={`เปิดดู ${name}`}
        className="w-9 h-9 rounded-full bg-[#FF1A1A] text-white flex items-center justify-center text-xs hover:bg-red-600 transition-colors shrink-0"
      >
        <i className="fa-solid fa-chevron-right" />
      </Link>
    </motion.div>
  );
}
