import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Check,
  Download,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Trophy,
} from 'lucide-react';
import { CHU_DE_TIN_HOC_5, DANH_SACH_LOP, MA_PIN_GIAO_VIEN } from '../data/schoolConfig';
import { QuizAttempt, QuizQuestion, StudentSubmission } from '../types';

interface TeacherPortalProps {
  questions: QuizQuestion[];
  attempts: QuizAttempt[];
  submissions: StudentSubmission[];
  onSaveQuestions: (questions: QuizQuestion[]) => void;
  onUpdateSubmission: (updated: StudentSubmission) => void;
  onDeleteSubmission: (id: string) => void;
  onResetDemoData: () => void;
}

type TeacherTab = 'questions' | 'stats' | 'gallery';

export const TeacherPortal: React.FC<TeacherPortalProps> = ({
  questions,
  attempts,
  submissions,
  onSaveQuestions,
  onUpdateSubmission,
  onDeleteSubmission,
  onResetDemoData,
}) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeTab, setActiveTab] = useState<TeacherTab>('stats');

  // Trạng thái Tab Quản lý câu hỏi
  const [filterTopicId, setFilterTopicId] = useState<string>(CHU_DE_TIN_HOC_5[0].id);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [qText, setQText] = useState('');
  const [qTopic, setQTopic] = useState(CHU_DE_TIN_HOC_5[0].id);
  const [qOptions, setQOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [qCorrect, setQCorrect] = useState<0 | 1 | 2 | 3>(0);
  const [qExplanation, setQExplanation] = useState('');
  const [qError, setQError] = useState('');

  // Trạng thái Tab Thống kê điểm
  const [statsClassFilter, setStatsClassFilter] = useState<string>('ALL');
  const [statsTopicFilter, setStatsTopicFilter] = useState<string>('ALL');

  // Trạng thái Tab Duyệt & Chấm bài
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [savedNoticeId, setSavedNoticeId] = useState<string | null>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === MA_PIN_GIAO_VIEN) {
      setIsUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Mã PIN chưa chính xác. Vui lòng kiểm tra lại!');
    }
  };

  // Logic Quản lý Câu hỏi
  const openCreateQuestion = () => {
    setEditingQuestionId(null);
    setQTopic(filterTopicId);
    setQText('');
    setQOptions(['', '', '', '']);
    setQCorrect(0);
    setQExplanation('');
    setQError('');
    setShowQuestionForm(true);
  };

  const openEditQuestion = (q: QuizQuestion) => {
    setEditingQuestionId(q.id);
    setQTopic(q.topicId);
    setQText(q.question);
    setQOptions([...q.options] as [string, string, string, string]);
    setQCorrect(q.correctIndex);
    setQExplanation(q.explanation);
    setQError('');
    setShowQuestionForm(true);
  };

  const handleSaveQuestionForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (qText.trim().length < 5) {
      setQError('Vui lòng nhập nội dung câu hỏi.');
      return;
    }
    if (qOptions.some((opt) => opt.trim().length === 0)) {
      setQError('Vui lòng nhập đủ 4 đáp án A, B, C, D.');
      return;
    }

    const payload: QuizQuestion = {
      id: editingQuestionId ?? `q-custom-${Date.now()}`,
      topicId: qTopic,
      question: qText.trim(),
      options: [
        qOptions[0].trim(),
        qOptions[1].trim(),
        qOptions[2].trim(),
        qOptions[3].trim(),
      ],
      correctIndex: qCorrect,
      explanation: qExplanation.trim() || 'Hãy ghi nhớ kiến thức Tin học lớp 5 này nhé!',
    };

    if (editingQuestionId) {
      onSaveQuestions(questions.map((item) => (item.id === editingQuestionId ? payload : item)));
    } else {
      onSaveQuestions([payload, ...questions]);
    }

    setFilterTopicId(qTopic);
    setShowQuestionForm(false);
  };

  const handleDeleteQuestion = (id: string) => {
    onSaveQuestions(questions.filter((q) => q.id !== id));
  };

  // Logic Thống kê điểm theo lớp
  const filteredAttempts = useMemo(() => {
    return attempts
      .filter((a) => statsClassFilter === 'ALL' || a.className === statsClassFilter)
      .filter((a) => statsTopicFilter === 'ALL' || a.topicId === statsTopicFilter)
      .sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
  }, [attempts, statsClassFilter, statsTopicFilter]);

  const statsSummary = useMemo(() => {
    if (filteredAttempts.length === 0) {
      return { total: 0, avg: '0.0', highRate: 0, topClass: '—' };
    }
    const sum = filteredAttempts.reduce((acc, a) => acc + a.score, 0);
    const highCount = filteredAttempts.filter((a) => a.score >= 8).length;
    const classCounts: Record<string, number> = {};
    filteredAttempts.forEach((a) => {
      classCounts[a.className] = (classCounts[a.className] ?? 0) + 1;
    });
    const topClass = Object.entries(classCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—';

    return {
      total: filteredAttempts.length,
      avg: (sum / filteredAttempts.length).toFixed(1),
      highRate: Math.round((highCount / filteredAttempts.length) * 100),
      topClass,
    };
  }, [filteredAttempts]);

  const exportCsvScores = () => {
    const headers = ['Họ và tên', 'Lớp', 'Chủ đề', 'Điểm (10)', 'Số câu đúng', 'Tổng câu', 'Thời gian (giây)'];
    const rows = filteredAttempts.map((a) => [
      `"${a.studentName.replace(/"/g, '""')}"`,
      a.className,
      `"${a.topicTitle.replace(/"/g, '""')}"`,
      a.score,
      a.correctCount,
      a.totalQuestions,
      a.durationSeconds,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bang_diem_tin_hoc_5_vinh6.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // MÀN HÌNH KHÓA MÃ PIN GIÁO VIÊN
  if (!isUnlocked) {
    return (
      <section className="max-w-md mx-auto px-4 py-16">
        <form
          onSubmit={handleUnlock}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-sky-500/15 text-sky-400 border border-sky-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-slate-50">Góc Giáo viên</h2>
            <p className="text-sm text-slate-300">
              Nhập mã PIN quản trị để thêm câu hỏi, xem bảng điểm và chấm bài triển lãm.
            </p>
          </div>

          <div className="text-left">
            <label htmlFor="teacher-pin" className="block text-sm font-semibold text-slate-200 mb-2">
              Mã PIN giáo viên
            </label>
            <input
              id="teacher-pin"
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (pinError) setPinError('');
              }}
              placeholder="Nhập mã PIN..."
              className="w-full px-4 py-3 text-center font-mono text-lg tracking-widest rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <p className="mt-2 text-xs text-slate-400 text-center">
              Mã PIN mẫu mặc định: <span className="font-mono font-semibold text-slate-200">{MA_PIN_GIAO_VIEN}</span>
            </p>
            {pinError && <p className="mt-2 text-sm text-rose-400 font-medium text-center">{pinError}</p>}
          </div>

          <button
            type="submit"
            className="w-full py-3 text-base font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 transition-colors cursor-pointer"
          >
            Mở khóa Góc Giáo viên
          </button>
        </form>
      </section>
    );
  }

  const topicQuestions = questions.filter((q) => q.topicId === filterTopicId);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Thanh tiêu đề quản trị */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <p className="text-sm font-medium text-sky-400">Khu vực quản trị giáo viên</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
            Quản lý Tin học Lớp 5 · Vinh 6
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Khôi phục dữ liệu mẫu</span>
          </button>
          <button
            type="button"
            onClick={() => setIsUnlocked(false)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 text-white hover:bg-slate-700 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Khóa lại</span>
          </button>
        </div>
      </div>

      {/* Thanh chuyển 3 tab chức năng giáo viên */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('stats')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
            activeTab === 'stats' ? 'bg-slate-800 text-sky-300 shadow-xs' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Thống kê điểm theo lớp</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('questions')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
            activeTab === 'questions' ? 'bg-slate-800 text-sky-300 shadow-xs' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Ngân hàng câu hỏi ({questions.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('gallery')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
            activeTab === 'gallery' ? 'bg-slate-800 text-sky-300 shadow-xs' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Duyệt & Chấm bài ({submissions.length})</span>
        </button>
      </div>

      {/* TAB 1: THỐNG KÊ ĐIỂM THEO LỚP */}
      {activeTab === 'stats' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <select
                aria-label="Lọc theo lớp"
                value={statsClassFilter}
                onChange={(e) => setStatsClassFilter(e.target.value)}
                className="px-3.5 py-2.5 text-sm font-medium rounded-xl border border-slate-700 bg-slate-950 text-slate-100 cursor-pointer"
              >
                <option value="ALL">Tất cả các lớp</option>
                {DANH_SACH_LOP.map((cls) => (
                  <option key={cls} value={cls}>
                    Lớp {cls}
                  </option>
                ))}
              </select>

              <select
                aria-label="Lọc theo chủ đề"
                value={statsTopicFilter}
                onChange={(e) => setStatsTopicFilter(e.target.value)}
                className="px-3.5 py-2.5 text-sm font-medium rounded-xl border border-slate-700 bg-slate-950 text-slate-100 cursor-pointer"
              >
                <option value="ALL">Tất cả chủ đề</option>
                {CHU_DE_TIN_HOC_5.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.orderLabel}: {t.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={exportCsvScores}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Xuất bảng điểm (.csv)</span>
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-400">Tổng lượt làm bài</p>
              <p className="font-display text-3xl font-bold text-slate-50 mt-1 tabular-nums">
                {statsSummary.total}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-400">Điểm trung bình</p>
              <p className="font-display text-3xl font-bold text-sky-400 mt-1 tabular-nums">
                {statsSummary.avg}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-400">Tỉ lệ đạt từ 8.0 trở lên</p>
              <p className="font-display text-3xl font-bold text-emerald-400 mt-1 tabular-nums">
                {statsSummary.highRate}%
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-400">Lớp tích cực nhất</p>
              <p className="font-display text-3xl font-bold text-orange-400 mt-1">
                {statsSummary.topClass === '—' ? '—' : `Lớp ${statsSummary.topClass}`}
              </p>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-xs font-semibold text-slate-300">
                    <th className="py-3.5 px-5">Họ và tên học sinh</th>
                    <th className="py-3.5 px-4">Lớp</th>
                    <th className="py-3.5 px-4">Chủ đề ôn tập</th>
                    <th className="py-3.5 px-4 text-right">Số câu đúng</th>
                    <th className="py-3.5 px-4 text-right">Điểm (10)</th>
                    <th className="py-3.5 px-5 text-right">Thời gian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-sm">
                  {filteredAttempts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        Chưa có dữ liệu làm bài cho bộ lọc đã chọn.
                      </td>
                    </tr>
                  ) : (
                    filteredAttempts.map((att) => (
                      <tr key={att.id} className="hover:bg-slate-800/40">
                        <td className="py-3.5 px-5 font-semibold text-slate-100">{att.studentName}</td>
                        <td className="py-3.5 px-4 text-slate-300">{att.className}</td>
                        <td className="py-3.5 px-4 text-slate-300">{att.topicTitle}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-300">
                          {att.correctCount}/{att.totalQuestions}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-mono font-bold tabular-nums ${
                            att.score >= 8
                              ? 'text-emerald-400'
                              : att.score >= 5
                              ? 'text-sky-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {att.score.toFixed(1)}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums text-slate-400">
                          {att.durationSeconds}s
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: QUẢN LÝ NGÂN HÀNG CÂU HỎI */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-2">
              {CHU_DE_TIN_HOC_5.map((t) => {
                const count = questions.filter((q) => q.topicId === t.id).length;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilterTopicId(t.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                      filterTopicId === t.id
                        ? 'bg-sky-600 border-sky-500 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {t.orderLabel} ({count})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={openCreateQuestion}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm câu hỏi mới</span>
            </button>
          </div>

          {showQuestionForm && (
            <form
              onSubmit={handleSaveQuestionForm}
              className="bg-slate-900 border-2 border-sky-500/40 rounded-2xl p-6 space-y-5"
            >
              <h3 className="font-display text-lg font-bold text-slate-50">
                {editingQuestionId ? 'Chỉnh sửa câu hỏi' : 'Thêm câu hỏi trắc nghiệm mới'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1.5">Chủ đề</label>
                  <select
                    value={qTopic}
                    onChange={(e) => setQTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-700 bg-slate-950 text-slate-100"
                  >
                    {CHU_DE_TIN_HOC_5.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.orderLabel}: {t.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                    Đáp án đúng
                  </label>
                  <select
                    value={qCorrect}
                    onChange={(e) => setQCorrect(Number(e.target.value) as 0 | 1 | 2 | 3)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-700 bg-slate-950 text-slate-100"
                  >
                    <option value={0}>Đáp án A</option>
                    <option value={1}>Đáp án B</option>
                    <option value={2}>Đáp án C</option>
                    <option value={3}>Đáp án D</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                  Nội dung câu hỏi
                </label>
                <textarea
                  rows={2}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Nhập câu hỏi dành cho học sinh lớp 5..."
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(['A', 'B', 'C', 'D'] as const).map((letter, idx) => (
                  <div key={letter}>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">
                      Phương án {letter}
                    </label>
                    <input
                      type="text"
                      value={qOptions[idx]}
                      onChange={(e) => {
                        const copy = [...qOptions] as [string, string, string, string];
                        copy[idx] = e.target.value;
                        setQOptions(copy);
                      }}
                      placeholder={`Nhập nội dung đáp án ${letter}...`}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                  Giải thích ngắn vì sao đúng
                </label>
                <input
                  type="text"
                  value={qExplanation}
                  onChange={(e) => setQExplanation(e.target.value)}
                  placeholder="Giải thích để học sinh hiểu bài ngay sau khi chọn..."
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500"
                />
              </div>

              {qError && <p className="text-sm font-medium text-rose-400">{qError}</p>}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowQuestionForm(false)}
                  className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
                >
                  Lưu câu hỏi
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {topicQuestions.map((q, index) => (
              <div
                key={q.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <p className="font-semibold text-slate-100">
                    Câu {index + 1}. {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-300">
                    {q.options.map((opt, idx) => (
                      <p
                        key={idx}
                        className={idx === q.correctIndex ? 'font-semibold text-emerald-400' : ''}
                      >
                        {(['A', 'B', 'C', 'D'] as const)[idx]}. {opt}
                        {idx === q.correctIndex ? ' (Đúng)' : ''}
                      </p>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400">Giải thích: {q.explanation}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditQuestion(q)}
                    aria-label="Sửa câu hỏi"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    aria-label="Xóa câu hỏi"
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DUYỆT, CHẤM SAO & NHẬN XÉT SẢN PHẨM */}
      {activeTab === 'gallery' && (
        <div className="space-y-4">
          {submissions.map((sub) => {
            const commentValue = commentDrafts[sub.id] ?? sub.teacherComment ?? '';
            return (
              <div
                key={sub.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-400">
                      {sub.category} · Lớp {sub.className} · {sub.studentName} · {sub.hearts} tim
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-50 mt-0.5">
                      {sub.title}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSubmission({ ...sub, approved: !sub.approved })
                      }
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
                        sub.approved
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                          : 'bg-slate-800 border-slate-700 text-slate-300'
                      }`}
                    >
                      {sub.approved ? 'Đang hiển thị' : 'Đang ẩn'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubmission(sub.id)}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa bài</span>
                    </button>
                  </div>
                </div>

                {/* Chấm sao & Nhận xét */}
                <div className="pt-3 border-t border-slate-800 flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-semibold text-slate-400 mr-1">Chấm sao:</span>
                    {[1, 2, 3, 4, 5].map((starNum) => (
                      <button
                        key={starNum}
                        type="button"
                        aria-label={`Chấm ${starNum} sao`}
                        onClick={() =>
                          onUpdateSubmission({ ...sub, teacherStars: starNum })
                        }
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            (sub.teacherStars ?? 0) >= starNum
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={commentValue}
                      onChange={(e) =>
                        setCommentDrafts((prev) => ({ ...prev, [sub.id]: e.target.value }))
                      }
                      placeholder="Nhập nhận xét khen ngợi hoặc góp ý của thầy/cô..."
                      className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-700 bg-slate-950 text-slate-100 placeholder:text-slate-500"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateSubmission({ ...sub, teacherComment: commentValue.trim() });
                        setSavedNoticeId(sub.id);
                        window.setTimeout(() => setSavedNoticeId(null), 2000);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 cursor-pointer shrink-0"
                    >
                      <Check className="w-4 h-4" />
                      <span>{savedNoticeId === sub.id ? 'Đã lưu' : 'Lưu nhận xét'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
