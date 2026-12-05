import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { CHU_DE_TIN_HOC_5 } from '../data/schoolConfig';
import { QuizAttempt, QuizQuestion, QuizTopic, StudentProfile } from '../types';
import {
  getSoundMuted,
  playCorrectSound,
  playSuccessFanfare,
  playWrongSound,
  setSoundMuted,
} from '../utils/sound';

interface QuizSectionProps {
  student: StudentProfile | null;
  questions: QuizQuestion[];
  attempts: QuizAttempt[];
  activeTopicId: string | null;
  onSelectTopic: (topicId: string | null) => void;
  onRequireStudent: (pendingAction: () => void) => void;
  onRecordAttempt: (attempt: QuizAttempt) => void;
}

interface AnswerRecord {
  question: QuizQuestion;
  selectedIndex: number;
  isCorrect: boolean;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getBadgeInfo(scoreOutOf10: number) {
  if (scoreOutOf10 >= 9) {
    return {
      title: 'Chuyên gia Tin học nhí',
      subtitle: 'Xuất sắc! Em nắm rất vững kiến thức chủ đề này.',
      toneClass: 'bg-amber-500/15 border-amber-500/30 text-amber-100',
      iconColor: 'text-amber-400',
    };
  }
  if (scoreOutOf10 >= 7) {
    return {
      title: 'Chiến binh Công nghệ',
      subtitle: 'Rất tốt! Em chỉ cần chú ý thêm một vài chi tiết nhỏ.',
      toneClass: 'bg-sky-500/15 border-sky-500/30 text-sky-100',
      iconColor: 'text-sky-400',
    };
  }
  if (scoreOutOf10 >= 5) {
    return {
      title: 'Người bạn Máy tính',
      subtitle: 'Khá tốt! Hãy xem lại các câu chưa đúng để đạt điểm tối đa nhé.',
      toneClass: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-100',
      iconColor: 'text-emerald-400',
    };
  }
  return {
    title: 'Cố gắng thêm nhé!',
    subtitle: 'Đừng nản lòng, em hãy đọc phần giải thích và thử làm lại bài nhé!',
    toneClass: 'bg-orange-500/15 border-orange-500/30 text-orange-100',
    iconColor: 'text-orange-400',
  };
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const TOPIC_ACCENTS: Record<QuizTopic['accentColor'], string> = {
  sky: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  indigo: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  orange: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
};

export const QuizSection: React.FC<QuizSectionProps> = ({
  student,
  questions,
  attempts,
  activeTopicId,
  onSelectTopic,
  onRequireStudent,
  onRecordAttempt,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showWrongOnly, setShowWrongOnly] = useState(true);
  const [muted, setMuted] = useState(getSoundMuted());

  const activeTopic = useMemo(
    () => CHU_DE_TIN_HOC_5.find((t) => t.id === activeTopicId) ?? null,
    [activeTopicId]
  );

  const topicQuestions = useMemo(
    () => questions.filter((q) => q.topicId === activeTopicId),
    [questions, activeTopicId]
  );

  // Bộ đếm thời gian làm bài (chạy khi đang làm bài và chưa kết thúc)
  useEffect(() => {
    if (!activeTopicId || isFinished) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeTopicId, isFinished]);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const beginTopicQuiz = (topicId: string) => {
    onSelectTopic(topicId);
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setElapsedSeconds(0);
    setIsFinished(false);
    setShowWrongOnly(true);
  };

  const handleStartTopic = (topicId: string) => {
    const count = questions.filter((q) => q.topicId === topicId).length;
    if (count === 0) return;

    if (!student) {
      onRequireStudent(() => beginTopicQuiz(topicId));
      return;
    }
    beginTopicQuiz(topicId);
  };

  const handleSelectOption = (optionIndex: number) => {
    if (selectedOption !== null) return;
    const currentQuestion = topicQuestions[currentIndex];
    if (!currentQuestion) return;

    const isCorrect = optionIndex === currentQuestion.correctIndex;
    setSelectedOption(optionIndex);
    setRecords((prev) => [
      ...prev,
      { question: currentQuestion, selectedIndex: optionIndex, isCorrect },
    ]);

    if (isCorrect) {
      playCorrectSound();
    } else {
      playWrongSound();
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex + 1 < topicQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    setIsFinished(true);
    const correctCount = records.filter((r) => r.isCorrect).length;
    const total = topicQuestions.length || 1;
    const scoreOutOf10 = Math.round((correctCount / total) * 100) / 10;

    if (scoreOutOf10 >= 5) {
      playSuccessFanfare();
    }

    if (student && activeTopic) {
      onRecordAttempt({
        id: `att-${Date.now()}`,
        studentName: student.name,
        className: student.className,
        topicId: activeTopic.id,
        topicTitle: activeTopic.title,
        score: scoreOutOf10,
        correctCount,
        totalQuestions: total,
        durationSeconds: elapsedSeconds,
        completedAt: new Date().toISOString(),
      });
    }
  };

  // MÀN HÌNH 1: CHỌN CHỦ ĐỀ ÔN TẬP
  if (!activeTopic) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-slate-800">
          <div>
            <p className="text-sm font-medium text-sky-400">Ôn tập trắc nghiệm tương tác</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Chọn chủ đề Tin học Lớp 5
            </h2>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center gap-2 self-start sm:self-auto px-4 py-2.5 text-sm font-medium rounded-xl border border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
            <span>{muted ? 'Âm thanh: Đang tắt' : 'Âm thanh: Đang bật'}</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CHU_DE_TIN_HOC_5.map((topic) => {
            const count = questions.filter((q) => q.topicId === topic.id).length;
            const studentBest = student
              ? attempts
                  .filter(
                    (a) =>
                      a.topicId === topic.id &&
                      a.studentName.toLowerCase() === student.name.toLowerCase() &&
                      a.className === student.className
                  )
                  .reduce<number | null>((best, curr) => (best === null || curr.score > best ? curr.score : best), null)
              : null;

            return (
              <div
                key={topic.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between gap-6 hover:border-sky-500/50 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span className={`px-2.5 py-1 rounded-md border ${TOPIC_ACCENTS[topic.accentColor]}`}>
                      {topic.orderLabel}
                    </span>
                    <span className="text-slate-400 tabular-nums">{count} câu hỏi</span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-50 leading-snug">
                    {topic.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{topic.subtitle}</p>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                  {studentBest !== null ? (
                    <span className="text-xs font-semibold text-emerald-400 tabular-nums">
                      Điểm cao nhất: {studentBest}/10
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Chưa làm bài</span>
                  )}

                  <button
                    type="button"
                    disabled={count === 0}
                    onClick={() => handleStartTopic(topic.id)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-500 transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Làm bài ngay</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // MÀN HÌNH 2: TỔNG KẾT CUỐI BÀI
  if (isFinished) {
    const correctCount = records.filter((r) => r.isCorrect).length;
    const total = topicQuestions.length || 1;
    const scoreOutOf10 = Math.round((correctCount / total) * 100) / 10;
    const badge = getBadgeInfo(scoreOutOf10);
    const wrongRecords = records.filter((r) => !r.isCorrect);
    const displayedRecords = showWrongOnly ? wrongRecords : records;

    return (
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <p className="text-sm font-medium text-sky-400">
                {activeTopic.orderLabel} · {activeTopic.title}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
                Kết quả làm bài của {student?.name ?? 'em'}
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-medium text-slate-400">Điểm tổng kết</p>
              <p className="font-display text-4xl font-extrabold text-sky-400 tabular-nums">
                {scoreOutOf10} <span className="text-lg font-semibold text-slate-500">/ 10</span>
              </p>
            </div>
          </div>

          {/* Huy hiệu khen thưởng */}
          <div className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${badge.toneClass}`}>
            <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
              {scoreOutOf10 >= 7 ? (
                <Trophy className={`w-7 h-7 ${badge.iconColor}`} />
              ) : (
                <Award className={`w-7 h-7 ${badge.iconColor}`} />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold opacity-80">Huy hiệu đạt được</p>
              <h3 className="font-display text-xl font-bold">{badge.title}</h3>
              <p className="text-sm opacity-90">{badge.subtitle}</p>
            </div>
          </div>

          {/* Chỉ số chi tiết */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800">
              <p className="text-xs text-slate-400">Số câu đúng</p>
              <p className="font-display text-xl font-bold text-emerald-400 tabular-nums mt-1">
                {correctCount} / {total}
              </p>
            </div>
            <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800">
              <p className="text-xs text-slate-400">Số câu sai</p>
              <p className="font-display text-xl font-bold text-rose-400 tabular-nums mt-1">
                {wrongRecords.length} câu
              </p>
            </div>
            <div className="bg-slate-950/70 rounded-xl p-4 border border-slate-800">
              <p className="text-xs text-slate-400">Thời gian làm</p>
              <p className="font-mono text-xl font-bold text-slate-100 tabular-nums mt-1">
                {formatDuration(elapsedSeconds)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => beginTopicQuiz(activeTopic.id)}
              className="inline-flex items-center gap-2 px-6 py-3 text-base font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Làm lại bài</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTopic(null)}
              className="inline-flex items-center gap-2 px-5 py-3 text-base font-semibold rounded-xl bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Chọn chủ đề khác</span>
            </button>
          </div>
        </motion.div>

        {/* Bảng xem lại các câu làm sai / toàn bộ bài */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-slate-50">
              {wrongRecords.length > 0 ? 'Xem lại bài làm' : 'Em đã trả lời đúng tất cả câu hỏi!'}
            </h3>
            {records.length > 0 && (
              <div className="inline-flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl self-start">
                <button
                  type="button"
                  onClick={() => setShowWrongOnly(true)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    showWrongOnly ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Câu làm sai ({wrongRecords.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShowWrongOnly(false)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    !showWrongOnly ? 'bg-slate-800 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Tất cả ({records.length})
                </button>
              </div>
            )}
          </div>

          {displayedRecords.length === 0 ? (
            <p className="text-sm text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-4">
              Tuyệt vời! Không có câu trả lời sai nào trong lượt làm bài này.
            </p>
          ) : (
            <div className="space-y-4">
              {displayedRecords.map((item, idx) => (
                <div
                  key={item.question.id}
                  className="p-5 rounded-xl border border-slate-800 bg-slate-950/60 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-slate-100">
                      Câu {idx + 1}: {item.question.question}
                    </p>
                    {item.isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        Đúng
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 shrink-0">
                        <XCircle className="w-4 h-4" />
                        Sai
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                    <p className={item.isCorrect ? 'text-emerald-400 font-medium' : 'text-rose-400 font-medium'}>
                      Em chọn: {OPTION_LETTERS[item.selectedIndex]}. {item.question.options[item.selectedIndex]}
                    </p>
                    <p className="text-emerald-400 font-semibold">
                      Đáp án đúng: {OPTION_LETTERS[item.question.correctIndex]}.{' '}
                      {item.question.options[item.question.correctIndex]}
                    </p>
                  </div>

                  <p className="text-sm text-slate-300 bg-slate-900 border border-slate-800 rounded-lg px-3.5 py-2.5">
                    <span className="font-semibold text-sky-400">Giải thích: </span>
                    {item.question.explanation}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // MÀN HÌNH 3: ĐANG LÀM BÀI TRẮC NGHIỆM
  const currentQuestion = topicQuestions[currentIndex];
  const progressPercent = ((currentIndex + (selectedOption !== null ? 1 : 0)) / topicQuestions.length) * 100;
  const isCurrentCorrect = selectedOption === currentQuestion?.correctIndex;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Thanh điều khiển trên bài thi */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onSelectTopic(null)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại chủ đề</span>
        </button>

        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-slate-200 tabular-nums">
            <Clock className="w-4 h-4 text-sky-400" />
            <span>{formatDuration(elapsedSeconds)}</span>
          </div>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            className="w-10 h-10 rounded-xl border border-slate-700 bg-slate-900 flex items-center justify-center text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-sky-400" />}
          </button>
        </div>
      </div>

      {/* Khung câu hỏi chính */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-sky-400">{activeTopic.title}</span>
            <span className="font-mono font-semibold text-slate-300 tabular-nums">
              Câu {currentIndex + 1}/{topicQuestions.length}
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-sky-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-50 leading-snug">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options.map((optionText, idx) => {
            const isSelected = selectedOption === idx;
            const isRightAnswer = idx === currentQuestion.correctIndex;
            const hasAnswered = selectedOption !== null;

            let buttonStyle =
              'border-slate-700 bg-slate-950/70 text-slate-100 hover:border-sky-400 hover:bg-sky-500/10';
            let letterStyle = 'bg-slate-800 text-slate-200 border-slate-700';

            if (hasAnswered) {
              if (isRightAnswer) {
                buttonStyle = 'border-emerald-500 bg-emerald-500/15 text-emerald-100';
                letterStyle = 'bg-emerald-600 text-white border-emerald-500';
              } else if (isSelected && !isRightAnswer) {
                buttonStyle = 'border-rose-500 bg-rose-500/15 text-rose-100';
                letterStyle = 'bg-rose-600 text-white border-rose-500';
              } else {
                buttonStyle = 'border-slate-800 bg-slate-950/40 text-slate-500';
                letterStyle = 'bg-slate-900 text-slate-500 border-slate-800';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-4 min-h-[60px] ${buttonStyle} ${
                  hasAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.995]'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-lg border font-display font-bold text-sm flex items-center justify-center shrink-0 transition-colors ${letterStyle}`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="text-base font-medium leading-snug flex-1">{optionText}</span>
                {hasAnswered && isRightAnswer && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                {hasAnswered && isSelected && !isRightAnswer && (
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Phản hồi tức thì & Giải thích */}
        {selectedOption !== null && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className={`rounded-xl border p-5 space-y-3 ${
              isCurrentCorrect
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-100'
                : 'bg-rose-500/15 border-rose-500/30 text-rose-100'
            }`}
          >
            <div className="flex items-center gap-2 font-display font-bold text-base">
              {isCurrentCorrect ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Chính xác! Em giỏi lắm.</span>
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>
                    Chưa đúng rồi! Đáp án đúng là {OPTION_LETTERS[currentQuestion.correctIndex]}.
                  </span>
                </>
              )}
            </div>
            <p className="text-sm leading-relaxed opacity-90">{currentQuestion.explanation}</p>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={handleNextQuestion}
                className="px-6 py-3 text-sm font-semibold rounded-xl bg-sky-600 text-white hover:bg-sky-500 transition-colors cursor-pointer"
              >
                {currentIndex + 1 < topicQuestions.length ? 'Câu tiếp theo' : 'Xem kết quả'}
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
