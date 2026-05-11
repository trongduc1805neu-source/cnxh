/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import ChapterList from './components/ChapterList';
import Quiz from './components/Quiz';
import ExamBuilderModal from './components/ExamBuilderModal';
import { Chapter } from './types';
import questionsData from './data/questions.json';
import { Info, Dices, Target } from 'lucide-react';

export default function App() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);

  useEffect(() => {
    // Assert the typing of imported JSON
    const typedData = questionsData as Chapter[];
    const processedData = typedData.map(ch => ({
      ...ch,
      questions: ch.questions.map(q => ({
        ...q,
        chapterId: ch.chapter
      }))
    }));
    setChapters(processedData);
  }, []);

  const handleStartExam = (examChapter: Chapter) => {
    setIsExamModalOpen(false);
    setSelectedChapter(examChapter);
  };

  const handleReviewWrongQuestions = () => {
    const stored = localStorage.getItem('anki_wrong_questions');
    if (stored) {
      try {
        const wrongQuestions = JSON.parse(stored);
        if (wrongQuestions.length > 0) {
          setSelectedChapter({
            chapter: 998, // Virtual chapter for wrong questions
            title: 'Ôn Lại Câu Sai',
            questions: wrongQuestions,
          });
        } else {
          alert('Tuyệt vời! Bạn không có câu sai nào cần ôn lại.');
        }
      } catch(e) {
        console.error(e);
        alert('Có lỗi xảy ra khi tải danh sách câu sai.');
      }
    } else {
      alert('Tuyệt vời! Bạn không có câu sai nào cần ôn lại.');
    }
  };

  return (
    <div className="h-screen w-full bg-surface text-ink font-sans flex flex-col overflow-hidden max-w-[430px] mx-auto md:max-w-none md:bg-surface">
      <header className="h-[60px] md:h-14 bg-surface/80 backdrop-blur-xl saturate-150 border-b border-hairline flex items-center justify-center px-4 shrink-0 pt-[env(safe-area-inset-top,16px)] pb-1 relative z-20">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[17px] tracking-tight">{selectedChapter ? (selectedChapter.chapter === 999 ? 'Đề Thi Ngẫu Nhiên' : selectedChapter.chapter === 998 ? 'Ôn Lại Câu Sai' : `Chương ${selectedChapter.chapter}`) : 'Tất Cả Chương'}</span>
        </div>
      </header>
      
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="w-80 border-r border-hairline bg-surface p-6 flex flex-col shrink-0 hidden md:flex overflow-hidden">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate mb-4 shrink-0">Danh sách chương</h2>
          
          <div className="flex flex-col gap-2 mb-4 shrink-0">
            <button 
              onClick={() => setIsExamModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 bg-primary text-white py-2.5 px-4 rounded-md font-medium hover:bg-primary-pressed transition-colors"
            >
              <Dices className="w-5 h-5" />
              Tạo đề thi ngẫu nhiên
            </button>
            <button 
              onClick={handleReviewWrongQuestions}
              className="w-full flex items-center justify-center gap-2 border border-hairline-strong text-ink py-2.5 px-4 rounded-md font-medium hover:bg-surface-soft transition-colors"
            >
              <Target className="w-5 h-5" />
              Ôn lại câu sai
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 -mr-2">
            <ChapterList 
              chapters={chapters} 
              onSelectChapter={setSelectedChapter} 
              selectedChapter={selectedChapter}
            />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col bg-surface md:bg-canvas relative overflow-hidden">
          {selectedChapter ? (
             <div className="flex-1 overflow-y-auto p-0 sm:p-10 relative">
               <Quiz 
                 chapter={selectedChapter} 
                 onBack={() => setSelectedChapter(null)} 
               />
             </div>
          ) : (
            <>
              {/* Mobile Chapter List View */}
              <div className="flex-1 flex flex-col w-full h-full pt-6 overflow-hidden md:hidden bg-surface relative">
                <div className="w-full flex-1 overflow-y-auto pb-[calc(env(safe-area-inset-bottom,20px)+20px)] px-5">
                  <div className="mb-6 flex justify-center w-full">
                    <img src="/VietQr-.png?v=1" alt="Donate QR" className="w-full max-w-[280px] h-auto object-contain mix-blend-multiply" />
                  </div>
                  
                  <div className="flex flex-col gap-3 mb-4">
                    <button 
                      onClick={() => setIsExamModalOpen(true)}
                      className="w-full h-11 flex items-center justify-center gap-2 bg-primary text-white rounded-md font-medium text-[16px] active:scale-[0.98] transition-transform"
                    >
                      <Dices className="w-[18px] h-[18px]" />
                      Tạo cấu trúc đề thi
                    </button>
                    <button 
                      onClick={handleReviewWrongQuestions}
                      className="w-full h-11 flex items-center justify-center gap-2 border border-hairline-strong text-ink rounded-md font-medium text-[16px] active:scale-[0.98] transition-transform"
                    >
                      <Target className="w-[18px] h-[18px]" />
                      Ôn lại câu sai
                    </button>
                  </div>

                  <ChapterList 
                    chapters={chapters} 
                    onSelectChapter={setSelectedChapter} 
                    selectedChapter={selectedChapter}
                  />
                </div>
              </div>
              
              {/* Desktop Empty State */}
              <div className="hidden md:flex flex-1 flex-col items-center justify-center text-slate">
                <div className="flex items-center justify-center p-6 w-full max-w-md">
                  <img src="/VietQr-.png?v=1" alt="Donate QR" className="w-full max-w-[360px] h-auto object-contain mix-blend-multiply" />
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {isExamModalOpen && (
        <ExamBuilderModal 
          chapters={chapters}
          onStartExam={handleStartExam}
          onClose={() => setIsExamModalOpen(false)}
        />
      )}
    </div>
  );
}
