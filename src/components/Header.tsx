import React, { useState } from 'react';
import { Menu, UserCheck, UserPlus, X } from 'lucide-react';
import { StudentProfile } from '../types';

export type ActiveTab = 'home' | 'quiz' | 'submit' | 'gallery' | 'teacher';

interface HeaderProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  student: StudentProfile | null;
  onOpenStudentModal: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'quiz', label: 'Ôn tập' },
  { id: 'submit', label: 'Gửi bài' },
  { id: 'gallery', label: 'Triển lãm' },
  { id: 'teacher', label: 'Góc Giáo viên' },
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigate,
  student,
  onOpenStudentModal,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (tab: ActiveTab) => {
    onNavigate(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Vùng 1: Tên thương hiệu 1 dòng duy nhất */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 rounded"
        >
          Tin học 5 · Vinh 6
        </button>

        {/* Vùng 2: 5 liên kết điều hướng dạng chữ sạch sẽ trên 1 dòng */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 rounded ${
                  isActive
                    ? 'text-sky-400 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-sky-400 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Vùng 3: 1 nút hành động chính — Định danh / Đổi học sinh */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenStudentModal}
            title={student ? 'Nhấn để đổi tên hoặc lớp học sinh' : 'Nhập họ tên và lớp của em'}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 min-h-[40px]"
          >
            {student ? (
              <>
                <UserCheck className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[150px] sm:max-w-[200px]">
                  {student.name} ({student.className}) · Đổi
                </span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Nhập tên học sinh</span>
              </>
            )}
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu trượt cho màn hình điện thoại & máy tính bảng */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-4 py-3 rounded-xl text-base font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-300 font-semibold'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
