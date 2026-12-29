"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { PhoneFramePortal } from "@/components/shared/PhoneFramePortal";

interface EditOption {
  id: string;
  label: string;
  target: string;
}

interface TargetOption {
  value: string;
  label: string;
}

interface EditModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionText?: string;
  options?: EditOption[];
  targetOptions?: TargetOption[];
  onSave?: (questionText: string, newOptions: EditOption[], extras?: { inputType?: string; fieldName?: string; suggestions?: string }) => void;
  onDelete?: () => void;
  // New fields for INPUT-type nodes
  inputType?: string | null;
  fieldName?: string | null;
  suggestions?: string | null;
}

export function EditModal({
  isOpen,
  onClose,
  questionText = "",
  options = [],
  targetOptions = [],
  onSave,
  onDelete,
  inputType: initialInputType = null,
  fieldName: initialFieldName = null,
  suggestions: initialSuggestions = null,
}: EditModalProps) {
  const [question, setQuestion] = useState(questionText);
  const [editOptions, setEditOptions] = useState(options);
  const [inputType, setInputType] = useState(initialInputType || "");
  const [fieldName, setFieldName] = useState(initialFieldName || "");
  const [suggestionsText, setSuggestionsText] = useState(() => {
    if (!initialSuggestions) return "";
    try {
      const arr = JSON.parse(initialSuggestions);
      return Array.isArray(arr) ? arr.join(", ") : "";
    } catch {
      return initialSuggestions;
    }
  });

  const isInputNode = !!inputType;

  const addOption = () => {
    setEditOptions([
      ...editOptions,
      { id: crypto.randomUUID(), label: "", target: targetOptions.length > 0 ? targetOptions[0].value : "" },
    ]);
  };

  const removeOption = (id: string) => {
    setEditOptions(editOptions.filter((o) => o.id !== id));
  };

  const updateOption = (id: string, field: "label" | "target", value: string) => {
    setEditOptions(
      editOptions.map((o) => (o.id === id ? { ...o, [field]: value } : o))
    );
  };

  const handleSaveClick = () => {
    if (onSave) {
      const sugArr = suggestionsText.trim()
        ? suggestionsText.split(",").map(s => s.trim()).filter(Boolean)
        : [];
      onSave(question, editOptions, {
        inputType: inputType || undefined,
        fieldName: fieldName || undefined,
        suggestions: sugArr.length > 0 ? JSON.stringify(sugArr) : undefined
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <PhoneFramePortal>
          {(inFrame) => (
            <div className={`${inFrame ? "absolute inset-0" : "fixed inset-0"} z-[100] flex items-center justify-center p-3 pointer-events-none`}>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto"
                onClick={onClose}
              />
              {/* Panel */}
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="แก้ไขคำถาม"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.2 }}
                className="relative w-full max-w-[398px] max-h-[85%] bg-white rounded-[24px] shadow-2xl flex flex-col pointer-events-auto overflow-hidden"
              >
                {/* Header */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                  <h3 className="font-bold text-sm">แก้ไขคำถาม</h3>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="ปิดหน้าต่าง"
                    className="w-9 h-9 rounded-full hover:bg-gray-200 flex items-center justify-center text-gray-500 transition shrink-0"
                  >
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>

            {/* Content */}
            <div className="p-6 flex-1 overflow-auto">
              <div className="mb-5">
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-2">
                  ข้อความคำถาม
                </label>
                <textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent resize-none h-24"
                />
              </div>

              {/* Input Type Config */}
              <div className="mb-5 bg-purple-50 rounded-lg p-4 border border-purple-100">
                <label className="block text-[10px] font-bold text-purple-500 uppercase mb-2">
                  <i className="fa-solid fa-keyboard mr-1" />
                  ประเภท Input (สำหรับ Flow แจ้งปัญหา)
                </label>
                <select
                  value={inputType}
                  onChange={(e) => setInputType(e.target.value)}
                  className="w-full text-xs p-2 border border-purple-200 rounded bg-white mb-3"
                >
                  <option value="">ไม่มี (Option-based แบบคลิกเลือก)</option>
                  <option value="TEXT">TEXT — กรอกข้อความสั้นๆ</option>
                  <option value="TEXTAREA">TEXTAREA — กรอกข้อความยาว</option>
                  <option value="NUMBER">NUMBER — กรอกตัวเลข</option>
                  <option value="OPTIONS">OPTIONS — คลิกตัวเลือกแบบ Card</option>
                  <option value="MAGIC_SEARCH">MAGIC_SEARCH — ค้นหาอาชีพ/ทักษะอัตโนมัติ</option>
                  <option value="DYNAMIC_REWARD">DYNAMIC_REWARD — ระบบคำนวณค่าตอบแทน</option>
                  <option value="CASCADING_OPTIONS">CASCADING_OPTIONS — เลือกหมวดหมู่ 2 ชั้น</option>
                </select>

                {isInputNode && (
                  <>
                    <label className="block text-[10px] font-bold text-purple-500 uppercase mb-1 mt-2">
                      ชื่อ Field (API / ProblemNode)
                    </label>
                    <select
                      value={fieldName}
                      onChange={(e) => setFieldName(e.target.value)}
                      className="w-full text-xs p-2 border border-purple-200 rounded bg-white mb-3"
                    >
                      <option value="">-- เลือก Field ใน ProblemNode --</option>
                      <option value="problemCategory">problemCategory (หมวดหมู่ปัญหา เช่น เงิน, งาน)</option>
                      <option value="bountyReward">bountyReward (Dynamic Reward Input)</option>
                      <option value="requesterProfile">requesterProfile (Cascading WorkType/Industry)</option>
                      <option value="magicSearch">magicSearch (ค้นหาอาชีพ/ทักษะ)</option>
                      <option value="rawDescription">rawDescription (คำอธิบายรายละเอียด)</option>
                      <option value="title">title (หัวข้อปัญหา)</option>
                      <option value="bountyPrize">bountyPrize (มูลค่าค่าตอบแทน)</option>
                      <option value="resourceType">resourceType (รูปแบบค่าตอบแทน CASH / SWAP)</option>
                      <option value="entityType">entityType (ประเภทผู้แจ้ง INDIVIDUAL / SME)</option>
                      <option value="primaryGap">primaryGap (ช่องโหว่ปัญหา SKILL_GAP / RESOURCE_GAP)</option>
                      <option value="urgencyState">urgencyState (ความเร่งด่วน NORMAL / URGENT)</option>
                    </select>

                    <label className="block text-[10px] font-bold text-purple-500 uppercase mb-1 mt-2">
                      Suggestion Chips (คั่นด้วย ,)
                    </label>
                    <input
                      type="text"
                      value={suggestionsText}
                      onChange={(e) => setSuggestionsText(e.target.value)}
                      className="w-full text-xs p-2 border border-purple-200 rounded bg-white"
                      placeholder="เช่น Programmer, Designer, Singer"
                    />
                  </>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-2">
                  ตัวเลือก (Options)
                </label>
                <div className="space-y-3">
                  {editOptions.map((opt) => (
                    <div
                      key={opt.id}
                      className="flex gap-2 items-start bg-gray-50 p-3 rounded-lg border border-gray-200"
                    >
                      <div className="cursor-grab text-gray-300 mt-2">
                        <i className="fa-solid fa-grip-vertical" />
                      </div>
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => updateOption(opt.id, "label", e.target.value)}
                          className="w-full text-xs p-2 border border-gray-200 rounded"
                          placeholder="ชื่อตัวเลือก"
                        />
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-500">ไปที่:</span>
                          <select
                            value={opt.target}
                            onChange={(e) => updateOption(opt.id, "target", e.target.value)}
                            className="text-xs p-1.5 border border-gray-200 rounded flex-1 bg-white"
                          >
                            {targetOptions.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <button
                        onClick={() => removeOption(opt.id)}
                        className="text-red-400 hover:text-red-600 mt-2"
                      >
                        <i className="fa-regular fa-trash-can" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={addOption}
                  className="mt-4 w-full py-2 bg-white border border-gray-200 text-brand-red text-xs font-semibold rounded-lg hover:bg-brand-red-50 transition shadow-sm"
                >
                  + เพิ่มตัวเลือกใหม่
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl hover:bg-gray-200 transition"
              >
                ยกเลิก
              </button>
              {onDelete && (
                <button
                  onClick={onDelete}
                  className="flex-1 py-2.5 bg-red-100 text-red-600 text-xs font-bold rounded-xl hover:bg-red-200 transition"
                >
                  ลบ
                </button>
              )}
              <button
                onClick={handleSaveClick}
                className="flex-1 py-2.5 bg-brand-black text-white text-xs font-bold rounded-xl hover:bg-black transition shadow-md"
              >
                บันทึก
              </button>
            </div>
            </motion.div>
          </div>
          )}
        </PhoneFramePortal>
        )}
    </AnimatePresence>
  );
}
