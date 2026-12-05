import { useEffect, useRef, useState } from 'react';
import { GallerySection } from './components/GallerySection';
import { ActiveTab, Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { QuizSection } from './components/QuizSection';
import { StudentModal } from './components/StudentModal';
import { SubmitWorkSection } from './components/SubmitWorkSection';
import { TeacherPortal } from './components/TeacherPortal';
import { SCHOOL_INFO } from './data/schoolConfig';
import { QuizAttempt, QuizQuestion, StudentProfile, StudentSubmission } from './types';
import {
  loadAttempts,
  loadQuestions,
  loadStudentProfile,
  loadSubmissions,
  resetAllDemoData,
  saveAttempts,
  saveQuestions,
  saveStudentProfile,
  saveSubmissions,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [activeQuizTopicId, setActiveQuizTopicId] = useState<string | null>(null);
  const [student, setStudent] = useState<StudentProfile | null>(() => loadStudentProfile());
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => loadQuestions());
  const [submissions, setSubmissions] = useState<StudentSubmission[]>(() => loadSubmissions());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => loadAttempts());

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [studentPromptHint, setStudentPromptHint] = useState<string | undefined>(undefined);
  const pendingActionRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const handleSaveStudent = (profile: StudentProfile) => {
    setStudent(profile);
    saveStudentProfile(profile);
    setStudentModalOpen(false);
    setStudentPromptHint(undefined);

    if (pendingActionRef.current) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      action();
    }
  };

  const handleOpenStudentModal = (hint?: string, pendingAction?: () => void) => {
    pendingActionRef.current = pendingAction ?? null;
    setStudentPromptHint(hint);
    setStudentModalOpen(true);
  };

  const handleRequireStudent = (pendingAction?: () => void) => {
    handleOpenStudentModal(
      'Em hãy nhập họ tên và chọn lớp để hệ thống ghi nhận kết quả học tập nhé!',
      pendingAction
    );
  };

  const handleRecordAttempt = (attempt: QuizAttempt) => {
    setAttempts((prev) => {
      const next = [attempt, ...prev];
      saveAttempts(next);
      return next;
    });
  };

  const handleSaveQuestions = (nextQuestions: QuizQuestion[]) => {
    setQuestions(nextQuestions);
    saveQuestions(nextQuestions);
  };

  const handleSubmitWork = (submission: StudentSubmission) => {
    setSubmissions((prev) => {
      const next = [submission, ...prev];
      saveSubmissions(next);
      return next;
    });
  };

  const handleToggleHeart = (submissionId: string) => {
    setSubmissions((prev) => {
      const next = prev.map((item) => {
        if (item.id !== submissionId) return item;
        const alreadyLiked = Boolean(item.likedByCurrentSession);
        return {
          ...item,
          hearts: Math.max(0, item.hearts + (alreadyLiked ? -1 : 1)),
          likedByCurrentSession: !alreadyLiked,
        };
      });
      saveSubmissions(next);
      return next;
    });
  };

  const handleUpdateSubmission = (updated: StudentSubmission) => {
    setSubmissions((prev) => {
      const next = prev.map((item) => (item.id === updated.id ? updated : item));
      saveSubmissions(next);
      return next;
    });
  };

  const handleDeleteSubmission = (id: string) => {
    setSubmissions((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveSubmissions(next);
      return next;
    });
  };

  const handleResetDemoData = () => {
    const fresh = resetAllDemoData();
    setQuestions(fresh.questions);
    setSubmissions(fresh.submissions);
    setAttempts(fresh.attempts);
  };

  const approvedCount = submissions.filter((s) => s.approved).length;

  const handleNavigate = (tab: ActiveTab) => {
    if (tab === 'quiz') {
      setActiveQuizTopicId(null);
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header
        activeTab={activeTab}
        onNavigate={handleNavigate}
        student={student}
        onOpenStudentModal={() => handleOpenStudentModal()}
      />

      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            <HeroSection
              student={student}
              onSaveStudent={handleSaveStudent}
              onNavigate={setActiveTab}
              totalQuestions={questions.length}
              totalSubmissions={approvedCount}
            />

            <div className="border-t border-slate-800/80 bg-slate-900/45">
              <QuizSection
                student={student}
                questions={questions}
                attempts={attempts}
                activeTopicId={null}
                onSelectTopic={(topicId) => {
                  setActiveQuizTopicId(topicId);
                  if (topicId) setActiveTab('quiz');
                }}
                onRequireStudent={(action) => {
                  handleRequireStudent(() => {
                    action();
                  });
                }}
                onRecordAttempt={handleRecordAttempt}
              />
            </div>

            <div className="border-t border-slate-800/80">
              <GallerySection
                submissions={submissions}
                onToggleHeart={handleToggleHeart}
                onGoToSubmit={() => setActiveTab('submit')}
              />
            </div>
          </>
        )}

        {activeTab === 'quiz' && (
          <QuizSection
            student={student}
            questions={questions}
            attempts={attempts}
            activeTopicId={activeQuizTopicId}
            onSelectTopic={setActiveQuizTopicId}
            onRequireStudent={handleRequireStudent}
            onRecordAttempt={handleRecordAttempt}
          />
        )}

        {activeTab === 'submit' && (
          <SubmitWorkSection
            student={student}
            onRequireStudent={handleRequireStudent}
            onSubmitWork={handleSubmitWork}
            onGoToGallery={() => setActiveTab('gallery')}
          />
        )}

        {activeTab === 'gallery' && (
          <GallerySection
            submissions={submissions}
            onToggleHeart={handleToggleHeart}
            onGoToSubmit={() => setActiveTab('submit')}
          />
        )}

        {activeTab === 'teacher' && (
          <TeacherPortal
            questions={questions}
            attempts={attempts}
            submissions={submissions}
            onSaveQuestions={handleSaveQuestions}
            onUpdateSubmission={handleUpdateSubmission}
            onDeleteSubmission={handleDeleteSubmission}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <footer className="border-t border-slate-800 bg-slate-900/70 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
          <p>
            © {new Date().getFullYear()} {SCHOOL_INFO.schoolName} · {SCHOOL_INFO.subjectName}
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => handleNavigate('quiz')}
              className="hover:text-slate-100 transition-colors cursor-pointer"
            >
              Ôn tập trắc nghiệm
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('gallery')}
              className="hover:text-slate-100 transition-colors cursor-pointer"
            >
              Triển lãm sản phẩm
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('teacher')}
              className="hover:text-slate-100 transition-colors cursor-pointer"
            >
              Góc Giáo viên
            </button>
          </div>
        </div>
      </footer>

      <StudentModal
        isOpen={studentModalOpen}
        currentStudent={student}
        promptHint={studentPromptHint}
        onSave={handleSaveStudent}
        onClose={() => {
          pendingActionRef.current = null;
          setStudentModalOpen(false);
        }}
      />
    </div>
  );
}
