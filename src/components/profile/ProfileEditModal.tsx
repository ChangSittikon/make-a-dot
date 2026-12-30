'use client';

import { useState, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { Camera, Loader2, X } from 'lucide-react';

const emptySubscribe = () => () => {};

interface EditableUser {
  name?: string | null;
  phone?: string | null;
  image?: string | null;
}

export default function ProfileEditModal({ user, onClose }: { user: EditableUser; onClose: () => void }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const [name, setName] = useState(user.name || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [previewImage, setPreviewImage] = useState(user.image || '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('phone', phone);
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        body: formData,
      });

      if (res.ok) {
        onClose();
        router.refresh();
      } else {
        setErrorMsg('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg('เกิดข้อผิดพลาดในการเชื่อมต่อ');
    } finally {
      setIsSaving(false);
    }
  };

  if (!mounted) return null;

  const frameEl = document.getElementById('mad-phone-frame');
  const overlayClass = frameEl ? 'absolute inset-0' : 'fixed inset-0';

  const content = (
    <div
      className={`${overlayClass} z-[100] flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 font-prompt`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="แก้ไขข้อมูลส่วนตัว"
        className="bg-white rounded-[24px] w-full max-w-[390px] max-h-[88%] overflow-y-auto shadow-2xl relative border border-slate-900/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-900/[0.07]">
          <h3 className="font-black text-[#0F172A]">แก้ไขข้อมูลส่วนตัว</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="w-9 h-9 flex items-center justify-center bg-[#FAFAFB] border border-slate-900/10 text-slate-600 rounded-full hover:border-[#FF1A1A] hover:text-[#FF1A1A] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          {errorMsg && (
            <p role="alert" className="text-xs font-semibold text-[#FF1A1A] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {errorMsg}
            </p>
          )}
          <div className="flex justify-center mb-2">
            <div className="relative group cursor-pointer" onClick={handleImageClick}>
              <img
                src={
                  previewImage ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=f3f4f6&color=374151`
                }
                alt="รูปโปรไฟล์"
                className="w-24 h-24 rounded-full border-4 border-white shadow-sm object-cover"
              />
              <div className="absolute inset-0 bg-black/50 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-5 h-5 text-white mb-0.5" />
                <span className="text-[10px] text-white font-semibold">เปลี่ยนรูป</span>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          <label className="block">
            <span className="block text-xs font-bold text-slate-500 mb-1">ชื่อ-นามสกุล</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[42px] bg-[#FAFAFB] border border-slate-900/15 rounded-xl px-3.5 text-sm text-[#0F172A] outline-none focus:border-[#FF1A1A] focus:bg-white transition-colors"
              required
            />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-slate-500 mb-1">เบอร์โทรศัพท์</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-h-[42px] bg-[#FAFAFB] border border-slate-900/15 rounded-xl px-3.5 text-sm text-[#0F172A] outline-none focus:border-[#FF1A1A] focus:bg-white transition-colors"
            />
          </label>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full min-h-[44px] bg-[#FF1A1A] text-white font-bold text-sm rounded-full mt-2 inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.98] disabled:opacity-55"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'บันทึกข้อมูล'}
          </button>
        </form>
      </div>
    </div>
  );

  return createPortal(content, frameEl || document.body);
}
