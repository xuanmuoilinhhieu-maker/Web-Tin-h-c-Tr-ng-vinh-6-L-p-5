import React, { useEffect, useState } from 'react';
import { GraduationCap, X } from 'lucide-react';
import { DANH_SACH_LOP, SCHOOL_INFO } from '../data/schoolConfig';
import { StudentProfile } from '../types';

interface StudentModalProps {
  isOpen: boolean;
  currentStudent: StudentProfile | null;
  promptHint?: string;
  onSave: (profile: StudentProfile) => void;
  onClose: () => void;
}

export const StudentModal: React.FC<StudentModalProps> = ({
  isOpen,
  currentStudent,
  promptHint,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState(currentStudent?.name ?? '');
  const [className, setClassName] = useState(currentStudent?.className ?? DANH_SACH_LOP[0]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName(currentStudent?.name ?? '');
      setClassName(currentStudent?.className ?? DANH_SACH_LOP[0]);
      setError('');
    }
  }, [isOpen, currentStudent]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError('Em hãy nhập đầy đủ họ và tên (ít nhất 2 ký tự) nhé!');
      return;
    }
    onSave({ name: trimmed, className });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="student-modal-title"
    >
      <div className="w-full max-w-md bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 id="student-modal-title" className="font-display text-lg font-bold text-slate-50">
                Thông tin học sinh
              </h2>
              <p className="text-xs text-slate-400">{SCHOOL_INFO.schoolName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {promptHint && (
            <p className="text-sm text-sky-200 bg-sky-500/15 border border-sky-500/30 rounded-xl px-4 py-3">
              {promptHint}
            </p>
          )}

          <div>
            <label htmlFor="modal-student-name" className="block text-sm font-semibold text-slate-200 mb-2">
              Họ và tên của em
            </label>
            <input
              id="modal-student-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ví dụ: Nguyễn Minh Anh"
              className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
            />
            {error && <p className="mt-2 text-sm text-rose-400 font-medium">{error}</p>}
          </div>

          <div>
            <label htmlFor="modal-student-class" className="block text-sm font-semibold text-slate-200 mb-2">
              Chọn lớp
            </label>
            <select
              id="modal-student-class"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 cursor-pointer"
            >
              {DANH_SACH_LOP.map((cls) => (
                <option key={cls} value={cls}>
                  Lớp {cls}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              Để sau
            </button>
            <button
              type="submit"
              className="px-6 py-3 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 rounded-xl transition-colors cursor-pointer shadow-xs"
            >
              Lưu & Tiếp tục
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
