import React, { useState, useEffect } from 'react';
import { Chapter, Question } from '../types';
import { X, Play, Settings2, Shuffle } from 'lucide-react';

interface Props {
  chapters: Chapter[];
  onStartExam: (examChapter: Chapter) => void;
  onClose: () => void;
}

export default function ExamBuilderModal({ chapters, onStartExam, onClose }: Props) {
  // Default structure: roughly proportional to chapter size, totaling ~40 questions
  const totalTarget = 40;
  const totalAvailable = chapters.reduce((sum, c) => sum + (c.questions?.length || 0), 0);
  
  const [structure, setStructure] = useState<Record<number, number>>({});

  useEffect(() => {
    const defaultStruct: Record<number, number> = {};
    let remaining = totalTarget;
    chapters.forEach((c, index) => {
      if (index === chapters.length - 1) {
        defaultStruct[c.chapter] = Math.min(remaining, c.questions?.length || 0);
      } else {
        const count = Math.min(
          Math.max(1, Math.round(( (c.questions?.length || 0) / totalAvailable) * totalTarget)),
          c.questions?.length || 0
        );
        defaultStruct[c.chapter] = count;
        remaining -= count;
      }
    });
    setStructure(defaultStruct);
  }, [chapters]);

  const updateCount = (chapterNumber: number, delta: number) => {
    setStructure(prev => {
      const maxAvailable = chapters.find(c => c.chapter === chapterNumber)?.questions?.length || 0;
      const current = prev[chapterNumber] || 0;
      const next = Math.max(0, Math.min(maxAvailable, current + delta));
      return { ...prev, [chapterNumber]: next };
    });
  };

  const totalSelected = Object.values(structure).reduce((sum: number, count) => sum + (count as number), 0);

  const handleStart = () => {
    let examQuestions: Question[] = [];
    
    chapters.forEach(c => {
      const count = structure[c.chapter] || 0;
      if (count > 0 && c.questions && c.questions.length > 0) {
        // Randomly shuffle and pick 'count' questions
        const shuffled = [...c.questions].sort(() => 0.5 - Math.random());
        examQuestions = [...examQuestions, ...shuffled.slice(0, count)];
      }
    });

    // Shuffle the final combined list
    examQuestions = examQuestions.sort(() => 0.5 - Math.random());

    // Create a virtual chapter for the exam
    const examChapter: Chapter = {
      chapter: 999, // Special ID for exam
      chapter_title: `Đề thi ngẫu nhiên (${examQuestions.length} câu)`,
      questions: examQuestions
    };

    onStartExam(examChapter);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-300">
      <div 
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm" 
        onClick={onClose}
      />
      <div className="relative w-full max-w-[430px] bg-surface sm:rounded-[24px] rounded-t-[24px] shadow-[0_16px_48px_-8px_rgba(0,0,0,0.2)] flex flex-col max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-full sm:slide-in-from-bottom-10 duration-400 ease-out">
        
        {/* iOS Drag Indicator */}
        <div className="w-full flex justify-center pt-3 pb-2 sm:hidden">
          <div className="w-10 h-1.5 bg-hairline-strong rounded-full opacity-50" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 pt-2 sm:pt-6 border-b border-hairline shrink-0">
          <div>
            <h2 className="text-[22px] font-bold text-ink tracking-tight flex items-center gap-2">
              <Shuffle className="w-6 h-6 text-primary" />
              Tạo Đề Ngẫu Nhiên
            </h2>
            <p className="text-slate text-[14px] mt-0.5">Tùy chỉnh số lượng câu hỏi mỗi chương</p>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-surface-soft flex items-center justify-center text-slate hover:text-ink active:scale-95 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="bg-canvas rounded-[16px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
            {chapters.map((chapter, index) => {
              const count = structure[chapter.chapter] || 0;
              const maxAvailable = chapter.questions?.length || 0;
              return (
                <div 
                  key={chapter.chapter}
                  className="relative p-4 flex items-center justify-between"
                >
                  <div className="flex-1 pr-4">
                    <p className="text-[16px] font-medium text-ink leading-tight line-clamp-1">
                      Chương {chapter.chapter}
                    </p>
                    <p className="text-[13px] text-slate mt-1">
                      Tối đa {maxAvailable} câu
                    </p>
                  </div>
                  
                  {/* iOS Style Stepper */}
                  <div className="flex items-center gap-3 bg-surface-soft/50 p-1 rounded-[10px]">
                    <button 
                      onClick={() => updateCount(chapter.chapter, -1)}
                      disabled={count <= 0}
                      className="w-8 h-8 rounded-[8px] flex items-center justify-center text-primary disabled:opacity-30 disabled:text-slate active:bg-hairline transition-colors"
                    >
                      <span className="text-[24px] font-light leading-none -mt-1">-</span>
                    </button>
                    <span className="w-5 text-center text-[17px] font-semibold tabular-nums">
                      {count}
                    </span>
                    <button 
                      onClick={() => updateCount(chapter.chapter, 1)}
                      disabled={count >= maxAvailable}
                      className="w-8 h-8 rounded-[8px] flex items-center justify-center text-primary disabled:opacity-30 disabled:text-slate active:bg-hairline transition-colors"
                    >
                      <span className="text-[22px] font-light leading-none -mt-0.5">+</span>
                    </button>
                  </div>

                  {index !== chapters.length - 1 && (
                    <div className="absolute left-4 right-0 bottom-0 h-[1px] bg-hairline" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-hairline bg-surface/80 backdrop-blur-xl shrink-0 pb-[calc(env(safe-area-inset-bottom,20px)+20px)] sm:pb-6">
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="text-[17px] text-ink font-medium">Tổng số câu hỏi</span>
            <span className="text-[24px] font-bold text-primary">{totalSelected}</span>
          </div>
          <button
            onClick={handleStart}
            disabled={totalSelected === 0}
            className="w-full h-[54px] rounded-[14px] bg-primary text-white font-semibold text-[17px] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-50 disabled:active:scale-100"
          >
            <Play className="w-5 h-5 fill-current" />
            Bắt Đầu Thi
          </button>
        </div>
      </div>
    </div>
  );
}
