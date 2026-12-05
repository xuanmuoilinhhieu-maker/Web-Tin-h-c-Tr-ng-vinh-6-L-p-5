import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Eye, Heart, Star, X } from 'lucide-react';
import { DANH_SACH_LOP, NHOM_SAN_PHAM } from '../data/schoolConfig';
import { ProductCategory, StudentSubmission } from '../types';
import { playHeartSound } from '../utils/sound';
import { CategoryArtwork, getCategoryMeta } from './CategoryArtwork';

interface GallerySectionProps {
  submissions: StudentSubmission[];
  onToggleHeart: (submissionId: string) => void;
  onGoToSubmit: () => void;
}

function formatDateVi(isoString: string): string {
  try {
    return new Date(isoString).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function downloadSubmissionAsset(sub: StudentSubmission): void {
  if (sub.fileDataUrl && sub.fileName) {
    const a = document.createElement('a');
    a.href = sub.fileDataUrl;
    a.download = sub.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  // Tải về tệp thông tin mô tả sản phẩm cho dữ liệu mẫu có sẵn
  const content = [
    `PHIẾU THÔNG TIN SẢN PHẨM TIN HỌC LỚP 5 — TRƯỜNG TIỂU HỌC VINH 6`,
    `================================================================`,
    `Tên sản phẩm : ${sub.title}`,
    `Học sinh     : ${sub.studentName}`,
    `Lớp          : ${sub.className}`,
    `Nhóm bài     : ${sub.category}`,
    `Tệp đính kèm : ${sub.fileName ?? sub.externalUrl ?? 'Không có'}`,
    `Lượt thả tim : ${sub.hearts}`,
    `Nhận xét GV  : ${sub.teacherComment ?? 'Chưa có nhận xét'}`,
    ``,
    `Mô tả sản phẩm:`,
    sub.description,
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sub.title.replace(/[^a-zA-Z0-9\u00C0-\u1EF9]+/g, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const GallerySection: React.FC<GallerySectionProps> = ({
  submissions,
  onToggleHeart,
  onGoToSubmit,
}) => {
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ProductCategory>('ALL');
  const [sortBy, setSortBy] = useState<'newest' | 'hearts'>('newest');
  const [detailItem, setDetailItem] = useState<StudentSubmission | null>(null);

  const visibleSubmissions = useMemo(() => {
    return submissions
      .filter((s) => s.approved)
      .filter((s) => selectedClass === 'ALL' || s.className === selectedClass)
      .filter((s) => selectedCategory === 'ALL' || s.category === selectedCategory)
      .sort((a, b) => {
        if (sortBy === 'hearts') return b.hearts - a.hearts;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [submissions, selectedClass, selectedCategory, sortBy]);

  const handleHeart = (id: string) => {
    playHeartSound();
    onToggleHeart(id);
    if (detailItem && detailItem.id === id) {
      setDetailItem((prev) =>
        prev
          ? {
              ...prev,
              hearts: prev.likedByCurrentSession ? prev.hearts - 1 : prev.hearts + 1,
              likedByCurrentSession: !prev.likedByCurrentSession,
            }
          : null
      );
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-sm font-medium text-sky-400">Triển lãm khối 5</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
            Góc Trưng bày Sản phẩm Số
          </h2>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Sắp xếp sản phẩm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'hearts')}
            className="px-3.5 py-2.5 text-sm font-medium rounded-xl border border-slate-700 bg-slate-900 text-slate-200 cursor-pointer"
          >
            <option value="newest">Mới gửi gần đây</option>
            <option value="hearts">Nhiều tim khen nhất</option>
          </select>
          <button
            type="button"
            onClick={onGoToSubmit}
            className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-orange-500 text-white hover:bg-orange-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Gửi bài mới
          </button>
        </div>
      </div>

      {/* Bộ lọc thông minh 2 tầng: Tầng 1 theo Lớp, Tầng 2 theo Dạng sản phẩm */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-semibold text-slate-400 min-w-[110px]">
            Tầng 1 · Theo lớp:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedClass('ALL')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedClass === 'ALL'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tất cả
            </button>
            {DANH_SACH_LOP.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setSelectedClass(cls)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedClass === cls
                    ? 'bg-slate-800 text-sky-300 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-800">
          <span className="text-xs font-semibold text-slate-400 min-w-[110px]">
            Tầng 2 · Loại bài:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-xl">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tất cả
            </button>
            {NHOM_SAN_PHAM.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-slate-800 text-orange-300 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat === 'PowerPoint (PPT)' ? 'PPT' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lưới thẻ sản phẩm */}
      {visibleSubmissions.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-bold text-slate-100">
            Chưa có sản phẩm nào phù hợp với bộ lọc này
          </p>
          <p className="text-sm text-slate-400">
            Em hãy thử chọn “Tất cả” hoặc gửi sản phẩm đầu tiên cho lớp mình nhé!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleSubmissions.map((sub) => {
            const meta = getCategoryMeta(sub.category);
            return (
              <article
                key={sub.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-sky-500/50 transition-colors"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setDetailItem(sub)}
                    className="block w-full aspect-[4/3] bg-slate-950 overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
                  >
                    <CategoryArtwork
                      category={sub.category}
                      thumbnailUrl={sub.thumbnailUrl}
                      title={sub.title}
                    />
                  </button>

                  <div className="p-5 space-y-2.5">
                    {/* Metadata sạch sẽ dùng dấu ngăn cách chấm giữa, không dùng pill */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className={`font-semibold ${meta.textClass}`}>{meta.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>Lớp {sub.className}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateVi(sub.createdAt)}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-50 leading-snug line-clamp-2">
                      {sub.title}
                    </h3>

                    <p className="text-sm font-medium text-slate-300">
                      Tác giả: {sub.studentName}
                    </p>

                    <p className="text-sm text-slate-400 line-clamp-2 leading-relaxed">
                      {sub.description}
                    </p>

                    {sub.teacherStars && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 pt-1">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="tabular-nums">Cô giáo chấm {sub.teacherStars}/5 sao</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 py-3.5 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleHeart(sub.id)}
                    aria-label={`Thả tim khen ngợi cho ${sub.title}`}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-xl border transition-all cursor-pointer ${
                      sub.likedByCurrentSession
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                        : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-rose-500/10 hover:border-rose-500/30 hover:text-rose-300'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        sub.likedByCurrentSession ? 'fill-rose-400 text-rose-400' : ''
                      }`}
                    />
                    <span className="tabular-nums">{sub.hearts}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDetailItem(sub)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Xem chi tiết</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Hộp thoại Xem chi tiết & Tải sản phẩm */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="detail-modal-title"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
              <div className="text-xs font-medium text-slate-400">
                {detailItem.category} · Lớp {detailItem.className} · {detailItem.studentName}
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                aria-label="Đóng chi tiết"
                className="w-9 h-9 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="aspect-[16/10] w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                <CategoryArtwork
                  category={detailItem.category}
                  thumbnailUrl={detailItem.thumbnailUrl}
                  title={detailItem.title}
                />
              </div>

              <div className="space-y-3">
                <h3 id="detail-modal-title" className="font-display text-2xl font-bold text-slate-50">
                  {detailItem.title}
                </h3>
                <p className="text-base text-slate-300 leading-relaxed">{detailItem.description}</p>
              </div>

              {(detailItem.teacherComment || detailItem.teacherStars) && (
                <div className="bg-amber-500/15 border border-amber-500/30 rounded-xl p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span>
                      Đánh giá của giáo viên
                      {detailItem.teacherStars ? ` (${detailItem.teacherStars}/5 sao)` : ''}
                    </span>
                  </div>
                  {detailItem.teacherComment && (
                    <p className="text-sm text-amber-100">{detailItem.teacherComment}</p>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => handleHeart(detailItem.id)}
                  className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl border transition-colors cursor-pointer ${
                    detailItem.likedByCurrentSession
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                      : 'bg-slate-950 border-slate-700 text-slate-200 hover:bg-rose-500/10'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      detailItem.likedByCurrentSession ? 'fill-rose-400 text-rose-400' : ''
                    }`}
                  />
                  <span>Thả tim ({detailItem.hearts})</span>
                </button>

                <div className="flex flex-wrap items-center gap-3">
                  {detailItem.externalUrl && (
                    <a
                      href={detailItem.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-amber-500 text-slate-950 hover:bg-amber-400 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Mở dự án trực tuyến</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => downloadSubmissionAsset(detailItem)}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{detailItem.fileDataUrl ? 'Tải tệp về' : 'Tải phiếu sản phẩm'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
