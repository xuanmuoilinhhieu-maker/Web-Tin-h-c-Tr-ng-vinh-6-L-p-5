import React, { useState } from 'react';
import { CheckCircle2, FileUp, Link2, Sparkles, UploadCloud } from 'lucide-react';
import { NHOM_SAN_PHAM } from '../data/schoolConfig';
import { ProductCategory, StudentProfile, StudentSubmission } from '../types';
import { playSuccessFanfare } from '../utils/sound';
import { getCategoryMeta } from './CategoryArtwork';

interface SubmitWorkSectionProps {
  student: StudentProfile | null;
  onRequireStudent: (pendingAction?: () => void) => void;
  onSubmitWork: (submission: StudentSubmission) => void;
  onGoToGallery: () => void;
}

const ACCEPTED_EXTENSIONS = '.doc,.docx,.ppt,.pptx,.sb3,.png,.jpg,.jpeg';

function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export const SubmitWorkSection: React.FC<SubmitWorkSectionProps> = ({
  student,
  onRequireStudent,
  onSubmitWork,
  onGoToGallery,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Scratch');
  const [submissionMode, setSubmissionMode] = useState<'file' | 'link'>('file');
  const [fileName, setFileName] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>(undefined);
  const [externalUrl, setExternalUrl] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submittedTitle, setSubmittedTitle] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');

    if (file.size > 3 * 1024 * 1024) {
      setError('Tệp hơi lớn (tối đa 3MB). Em hãy nén nhỏ lại hoặc dán liên kết trực tuyến nhé!');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFileDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!student) {
      onRequireStudent();
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3) {
      setError('Em hãy đặt tên cho sản phẩm của mình nhé (ít nhất 3 ký tự).');
      return;
    }

    if (submissionMode === 'file' && !fileName) {
      setError('Em hãy chọn tệp sản phẩm từ máy tính để tải lên.');
      return;
    }

    if (submissionMode === 'link' && !isValidHttpUrl(externalUrl)) {
      setError('Liên kết chưa đúng định dạng (cần bắt đầu bằng https:// hoặc http://).');
      return;
    }

    const isImageFile =
      submissionMode === 'file' &&
      fileDataUrl &&
      /\.(png|jpe?g)$/i.test(fileName);

    const newSubmission: StudentSubmission = {
      id: `sub-${Date.now()}`,
      studentName: student.name,
      className: student.className,
      title: trimmedTitle,
      category,
      description:
        description.trim() ||
        `Sản phẩm ${category} thực hành môn Tin học lớp 5 của bạn ${student.name} (${student.className}).`,
      submissionMode,
      fileName: submissionMode === 'file' ? fileName : undefined,
      fileDataUrl: submissionMode === 'file' ? fileDataUrl : undefined,
      externalUrl: submissionMode === 'link' ? externalUrl.trim() : undefined,
      thumbnailUrl: isImageFile ? fileDataUrl : undefined,
      hearts: 1,
      likedByCurrentSession: true,
      approved: true,
      createdAt: new Date().toISOString(),
    };

    onSubmitWork(newSubmission);
    playSuccessFanfare();
    setSubmittedTitle(trimmedTitle);
    setTitle('');
    setFileName('');
    setFileDataUrl(undefined);
    setExternalUrl('');
    setDescription('');
  };

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="border-b border-slate-800 pb-6">
        <p className="text-sm font-medium text-orange-400">Nộp bài thực hành</p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
          Gửi sản phẩm học tập lên Triển lãm
        </h2>
        <p className="text-base text-slate-300 mt-2">
          Chia sẻ bài soạn thảo Word, trình chiếu PowerPoint, trò chơi Scratch hoặc tranh vẽ Paint
          của em cùng thầy cô và các bạn khối 5.
        </p>
      </div>

      {submittedTitle && (
        <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-lg font-bold text-emerald-100">
                Nộp sản phẩm thành công!
              </h3>
              <p className="text-sm text-emerald-200 mt-0.5">
                Bài làm <strong>“{submittedTitle}”</strong> đã được trưng bày trên Góc Triển lãm.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToGallery}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 transition-colors shrink-0 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Xem trên Triển lãm</span>
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-7"
      >
        {/* Thông tin học sinh tự động điền */}
        <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {student ? (
            <div>
              <p className="text-xs font-medium text-slate-400">Học sinh nộp bài (tự động điền)</p>
              <p className="font-display text-lg font-bold text-slate-50 mt-0.5">
                {student.name} — Lớp {student.className}
              </p>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold text-amber-300">
                Em chưa nhập tên và lớp của mình
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Nhấn nút bên cạnh để điền nhanh thông tin học sinh trước khi nộp bài nhé.
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={() => onRequireStudent()}
            className="px-4 py-2.5 text-sm font-semibold rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer self-start sm:self-auto"
          >
            {student ? 'Đổi học sinh' : 'Nhập tên học sinh'}
          </button>
        </div>

        {/* Tên sản phẩm */}
        <div>
          <label htmlFor="work-title" className="block text-sm font-semibold text-slate-200 mb-2">
            Tên sản phẩm của em <span className="text-rose-400">*</span>
          </label>
          <input
            id="work-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ví dụ: Thiệp chúc mừng 20/11, Trò chơi hứng táo..."
            className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>

        {/* Chọn 1 trong 4 nhóm sản phẩm bắt buộc */}
        <div>
          <span className="block text-sm font-semibold text-slate-200 mb-3">
            Chọn loại sản phẩm <span className="text-rose-400">*</span>
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {NHOM_SAN_PHAM.map((item) => {
              const meta = getCategoryMeta(item);
              const Icon = meta.Icon;
              const isSelected = category === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setCategory(item)}
                  className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer flex flex-col gap-2 ${
                    isSelected
                      ? 'border-sky-500 bg-sky-500/15 text-slate-50'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-display font-bold text-sm">{item}</span>
                  <span className="text-xs text-slate-400">{meta.extHint}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chọn tải tệp hoặc dán liên kết */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold text-slate-200">
              Tệp sản phẩm hoặc liên kết dự án <span className="text-rose-400">*</span>
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => setSubmissionMode('file')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  submissionMode === 'file'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileUp className="w-3.5 h-3.5" />
                <span>Tải tệp lên</span>
              </button>
              <button
                type="button"
                onClick={() => setSubmissionMode('link')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  submissionMode === 'link'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Dán liên kết Scratch</span>
              </button>
            </div>
          </div>

          {submissionMode === 'file' ? (
            <label className="block border-2 border-dashed border-slate-700 hover:border-sky-400 rounded-2xl p-6 text-center bg-slate-950/60 hover:bg-sky-500/10 transition-colors cursor-pointer">
              <input
                type="file"
                accept={ACCEPTED_EXTENSIONS}
                onChange={handleFileChange}
                className="sr-only"
              />
              <UploadCloud className="w-10 h-10 text-sky-400 mx-auto mb-3" />
              {fileName ? (
                <div className="space-y-1">
                  <p className="text-base font-semibold text-sky-300">{fileName}</p>
                  <p className="text-xs text-slate-400">Nhấn vào đây nếu muốn đổi tệp khác</p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-base font-semibold text-slate-100">
                    Bấm để chọn tệp từ máy tính hoặc điện thoại
                  </p>
                  <p className="text-xs text-slate-400">
                    Hỗ trợ: .doc, .docx, .ppt, .pptx, .sb3, .png, .jpg (tối đa 3MB)
                  </p>
                </div>
              )}
            </label>
          ) : (
            <div>
              <input
                type="url"
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://scratch.mit.edu/projects/..."
                className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
              <p className="mt-2 text-xs text-slate-400">
                Dán đường dẫn dự án Scratch trực tuyến hoặc liên kết Google Drive / Slides đã chia sẻ.
              </p>
            </div>
          )}
        </div>

        {/* Mô tả ngắn */}
        <div>
          <label htmlFor="work-desc" className="block text-sm font-semibold text-slate-200 mb-2">
            Mô tả ngắn về sản phẩm
          </label>
          <textarea
            id="work-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Em đã dùng công cụ gì hoặc cách chơi trò chơi này như thế nào..."
            className="w-full px-4 py-3 text-base rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
          />
        </div>

        {error && (
          <p className="text-sm font-medium text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-7 py-3.5 text-base font-semibold rounded-xl bg-orange-500 text-white hover:bg-orange-400 active:scale-[0.99] transition-all cursor-pointer shadow-xs"
          >
            Gửi sản phẩm ngay
          </button>
        </div>
      </form>
    </section>
  );
};
