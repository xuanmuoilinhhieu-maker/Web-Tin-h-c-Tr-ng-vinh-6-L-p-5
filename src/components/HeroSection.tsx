import React, { useState } from 'react';
import { ArrowRight, Award, BookOpen, FolderUp, Images, Sparkles } from 'lucide-react';
import { DANH_SACH_LOP, SCHOOL_INFO } from '../data/schoolConfig';
import { StudentProfile } from '../types';
import { ActiveTab } from './Header';

interface HeroSectionProps {
  student: StudentProfile | null;
  onSaveStudent: (profile: StudentProfile) => void;
  onNavigate: (tab: ActiveTab) => void;
  totalQuestions: number;
  totalSubmissions: number;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  student,
  onSaveStudent,
  onNavigate,
  totalQuestions,
  totalSubmissions,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [classInput, setClassInput] = useState(DANH_SACH_LOP[0]);
  const [formError, setFormError] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);

  const handleQuickCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (trimmed.length < 2) {
      setFormError('Em hãy gõ họ và tên của mình trước khi bắt đầu nhé!');
      return;
    }
    onSaveStudent({ name: trimmed, className: classInput });
    setFormError('');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 sm:pt-12 sm:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Cột trái: Giới thiệu + Điểm danh nhanh / Hành động chính */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-8">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-sky-400">
              <span>{SCHOOL_INFO.schoolName}</span>
              <span aria-hidden="true">·</span>
              <span>{SCHOOL_INFO.subjectName}</span>
              <span aria-hidden="true">·</span>
              <span className="text-slate-400">{SCHOOL_INFO.academicYear}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight text-slate-50 leading-[1.15] text-balance">
              Khám phá Tin học Lớp 5 thật vui, sáng tạo mỗi ngày
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              Cùng ôn tập kiến thức qua trò chơi trắc nghiệm 5 chủ đề, gửi sản phẩm Word,
              PowerPoint, Scratch, Paint và thả tim khen ngợi bài làm của các bạn khối 5.
            </p>
          </div>

          {/* Biểu mẫu định danh gọn nhẹ ngay trên màn hình nếu chưa nhập tên */}
          {!student ? (
            <form
              onSubmit={handleQuickCheckIn}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-bold text-slate-50">
                  Điểm danh vào lớp học
                </h2>
                <span className="text-xs font-medium text-slate-400">Không cần mật khẩu</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-8">
                  <label htmlFor="hero-name" className="sr-only">
                    Họ và tên học sinh
                  </label>
                  <input
                    id="hero-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (formError) setFormError('');
                    }}
                    placeholder="Nhập họ và tên của em..."
                    className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 focus:bg-slate-900 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label htmlFor="hero-class" className="sr-only">
                    Chọn lớp
                  </label>
                  <select
                    id="hero-class"
                    value={classInput}
                    onChange={(e) => setClassInput(e.target.value)}
                    className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 focus:bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 cursor-pointer"
                  >
                    {DANH_SACH_LOP.map((cls) => (
                      <option key={cls} value={cls}>
                        Lớp {cls}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formError && <p className="text-sm font-medium text-rose-400">{formError}</p>}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                  <span>Bắt đầu học ngay</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 transition-colors cursor-pointer"
                >
                  <span>Xem triển lãm lớp 5</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
              <div>
                <p className="text-sm font-medium text-sky-400">
                  Sẵn sàng học tập · Lớp {student.className}
                </p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-50 mt-1">
                  Chào mừng {student.name} trở lại!
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                  <BookOpen className="w-5 h-5" />
                  <span>Làm bài trắc nghiệm</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('submit')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold rounded-xl bg-orange-500 text-white hover:bg-orange-400 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
                >
                  <FolderUp className="w-5 h-5" />
                  <span>Gửi sản phẩm</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold rounded-xl bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <Images className="w-5 h-5" />
                  <span>Triển lãm</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Cột phải: Ảnh minh họa phòng máy Tiểu học Vinh 6 */}
        <div className="lg:col-span-6">
          <div className="h-full min-h-[260px] lg:min-h-[380px] rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 shadow-xs">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_vinh6_informatics_1796440355014.jpg"
                alt="Phòng học Tin học sáng tạo Trường Tiểu học Vinh 6"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full min-h-[300px] bg-gradient-to-br from-sky-600 via-sky-700 to-indigo-800 p-8 flex flex-col justify-center items-center text-white text-center gap-4">
                <Sparkles className="w-12 h-12 text-amber-300" />
                <p className="font-display text-2xl font-bold">Phòng Tin học Số Vinh 6</p>
                <p className="text-sky-100 max-w-sm">
                  Nơi học sinh lớp 5 rèn luyện tư duy máy tính và trưng bày sản phẩm sáng tạo.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dải thông tin tổng quan 4 cột ngay dưới Hero */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('quiz')}
          className="text-left bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-sky-500/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-400">Ngân hàng ôn tập</p>
          <p className="font-display text-2xl font-bold text-slate-50 mt-1 tabular-nums">
            {totalQuestions} câu hỏi
          </p>
          <p className="text-sm text-sky-400 font-medium mt-1">5 chủ đề chuẩn lớp 5</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('submit')}
          className="text-left bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-orange-500/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-400">Nộp bài thực hành</p>
          <p className="font-display text-2xl font-bold text-slate-50 mt-1 tabular-nums">
            4 nhóm bài
          </p>
          <p className="text-sm text-orange-400 font-medium mt-1">Word, PPT, Scratch, Paint</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('gallery')}
          className="text-left bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-amber-500/50 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-400">Góc triển lãm</p>
          <p className="font-display text-2xl font-bold text-slate-50 mt-1 tabular-nums">
            {totalSubmissions} sản phẩm
          </p>
          <p className="text-sm text-amber-400 font-medium mt-1">Xem bài và thả tim bạn bè</p>
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Khen thưởng học tập</p>
            <p className="font-display text-2xl font-bold text-slate-50 mt-1 flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-400 shrink-0" />
              <span>Huy hiệu</span>
            </p>
          </div>
          <p className="text-sm text-emerald-400 font-medium mt-1">Chuyên gia Tin học nhí</p>
        </div>
      </div>
    </section>
  );
};
