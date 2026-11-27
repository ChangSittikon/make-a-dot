'use client';

import React from 'react';
import Link from 'next/link';

export interface ProjectItem {
  id: string;
  title?: string;
  status: string;
  industry?: {
    name: string;
    icon?: string;
  };
  owner?: {
    image?: string | null;
  };
  _count?: {
    members: number;
  };
}

interface ProjectListTabProps {
  projects: ProjectItem[];
}

const getProjectStatusDisplay = (status: string) => {
  switch (status) {
    case 'OPEN':
      return { text: 'OPEN', color: 'text-brand-red', dot: 'bg-brand-red animate-pulse', bg: 'bg-red-50', border: 'border-red-100' };
    case 'ACTIVE':
      return { text: 'ACTIVE', color: 'text-blue-600', dot: 'bg-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' };
    case 'COMPLETED':
      return { text: 'COMPLETED', color: 'text-emerald-600', dot: 'bg-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-100' };
    case 'DRAFT':
    default:
      return { text: 'DRAFT', color: 'text-gray-500', dot: 'bg-gray-400', bg: 'bg-gray-50', border: 'border-gray-100' };
  }
};

export const ProjectListTab: React.FC<ProjectListTabProps> = ({ projects }) => {
  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-[20px] p-8 text-center shadow-sm border border-transparent">
        <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <i className="fa-solid fa-layer-group text-2xl text-gray-300"></i>
        </div>
        <h3 className="text-base font-bold text-gray-900 mb-1">ยังไม่มีโปรเจกต์ในระบบ</h3>
        <p className="text-xs text-gray-500 mb-5">เริ่มต้นสร้างโปรเจกต์แรกของคุณ เพื่อหาทีมงานมาร่วมสร้างสรรค์!</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 grid-cols-1 pb-10">
      {projects.map((project) => {
        const statusInfo = getProjectStatusDisplay(project.status);
        const memberCount = project._count?.members || 0;

        return (
          <div key={project.id} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition group flex flex-col h-full border border-transparent hover:border-gray-50">
            <div className="flex justify-between items-start mb-2.5">
              <div className="flex gap-2">
                <span className={`inline-flex items-center gap-1.5 ${statusInfo.bg} ${statusInfo.color} text-[9px] font-bold px-2 py-1 rounded-full uppercase tracking-wider border ${statusInfo.border}`}>
                  <span className={`w-1.5 h-1.5 ${statusInfo.dot} rounded-full`}></span>
                  {statusInfo.text}
                </span>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-bold text-gray-900 leading-none mt-1">
                  {statusInfo.text === 'DRAFT' ? 'เตรียมระดมทุน' : 'หาทีมร่วมงาน'}
                </p>
                <p className="text-[8px] text-gray-400 font-medium uppercase tracking-wide mt-1">สถานะโปรเจกต์</p>
              </div>
            </div>

            <div className="flex-1 mb-2">
              <h3 className="text-sm font-bold text-gray-900 mb-1.5 line-clamp-2 leading-snug">
                {project.title || 'ไม่ได้ระบุชื่อโปรเจกต์'}
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.industry && (
                  <span className="bg-gray-50 text-gray-600 text-[10px] px-2 py-1 rounded-md font-medium border border-gray-100 flex items-center gap-1.5">
                    <i className={`${project.industry.icon || 'fa-solid fa-briefcase'} text-gray-400`}></i> {project.industry.name}
                  </span>
                )}
              </div>
            </div>

            <div className="pt-3 mt-2 border-t border-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1.5 relative z-10">
                  <div className="w-7 h-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center overflow-hidden">
                    {project.owner?.image ? (
                      <img src={project.owner.image} alt="Owner" className="w-full h-full object-cover" />
                    ) : (
                      <i className="fa-solid fa-user text-gray-400 text-[10px]"></i>
                    )}
                  </div>
                  {memberCount > 1 && (
                    <div className="w-7 h-7 rounded-full bg-gray-50 border-2 border-white flex items-center justify-center text-[9px] font-bold text-gray-500 z-0">
                      +{memberCount - 1}
                    </div>
                  )}
                </div>
              </div>
              <Link 
                href={`/project/${project.id}`} 
                className="bg-white border border-gray-200 text-gray-700 text-[10px] px-4 py-1.5 rounded-full font-bold hover:bg-gray-50 transition-colors shadow-sm"
              >
                ขอร่วมทีม
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
};