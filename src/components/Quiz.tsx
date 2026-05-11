import React, { useState, useEffect } from 'react';
import { Chapter, Question } from '../types';
import { ArrowLeft, CheckCircle2, XCircle, RotateCcw, Presentation } from 'lucide-react';
import PdfViewerModal from './PdfViewerModal';

interface Props {
  chapter: Chapter;
  onBack: () => void;
}

const LOCAL_STORAGE_KEY = 'anki_wrong_questions';

const addWrongQuestion = (q: Question) => {
  try {
    const current = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    if (!current.find((item: Question) => item.chapterId === q.chapterId && item.id === q.id)) {
      current.push(q);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(current));
    }
  } catch (e) {
    console.error(e);
  }
};

const removeWrongQuestion = (q: Question) => {
  try {
    const current = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) || '[]');
    const filtered = current.filter((item: Question) => !(item.chapterId === q.chapterId && item.id === q.id));
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error(e);
  }
};

export default function Quiz({ chapter, onBack }: Props) {
  // The queue of questions to answer
  const [queue, setQueue] = useState<Question[]>([]);
  // The question currently being displayed
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  
  // The option the user selected (if any)
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  // Whether the selected option is correct
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  
  // PDF Viewer Modal
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [currentPdfUrl, setCurrentPdfUrl] = useState('');

  // Counters for progress
  const [masteredCount, setMasteredCount] = useState(0);
  const totalQuestions = chapter.questions?.length || 0;

  // Initialize the queue when the chapter changes
  useEffect(() => {
    if (chapter.questions && chapter.questions.length > 0) {
      const initialQueue = [...chapter.questions];
      setQueue(initialQueue);
      setCurrentQuestion(initialQueue[0]);
    } else {
      setQueue([]);
      setCurrentQuestion(null);
    }
    setMasteredCount(0);
    setSelectedOption(null);
    setIsCorrect(null);
  }, [chapter]);

  const handleSelectOption = (key: string) => {
    if (selectedOption || !currentQuestion) return; // Prevent multiple submittions

    setSelectedOption(key);
    
    // Some correct_answer values might have trailing spaces
    const correctKey = currentQuestion.correct_answer?.trim().toUpperCase() || "";
    const isAnswerCorrect = key.toUpperCase() === correctKey;
    
    setIsCorrect(isAnswerCorrect);

    if (isAnswerCorrect) {
      removeWrongQuestion(currentQuestion);
    } else {
      addWrongQuestion(currentQuestion);
    }

    // Wait a brief moment to show feedback before proceeding
    const delay = isAnswerCorrect ? 1200 : 2500; // longer delay if wrong to see the correct answer

    setTimeout(() => {
      setQueue((prevQueue) => {
        let newQueue = [...prevQueue];
        
        // Remove the current question from the front of the queue
        newQueue.shift();

        if (isAnswerCorrect) {
          // Increase mastered count
          setMasteredCount((prev) => prev + 1);
        } else {
          // SPACED REPETITION LOGIC:
          // If answered incorrectly, push the question back into the queue.
          // Wait 3 questions before asking again, or put at the end if fewer questions remain.
          const insertIndex = Math.min(3, newQueue.length);
          newQueue.splice(insertIndex, 0, currentQuestion);
        }

        // Set next question
        if (newQueue.length > 0) {
          setCurrentQuestion(newQueue[0]);
        } else {
          setCurrentQuestion(null);
        }
        
        // Reset states for the next question
        setSelectedOption(null);
        setIsCorrect(null);
        return newQueue;
      });
    }, delay);
  };

  // If there are no questions in this chapter
  if (totalQuestions === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-8 w-full px-5">
        <button onClick={onBack} className="mb-6 inline-flex items-center text-primary active:opacity-50 font-medium md:hidden text-[17px]">
          <ArrowLeft className="w-5 h-5 mr-1" /> Trở lại
        </button>
        <div className="bg-canvas rounded-xl border border-hairline p-10 text-center shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <p className="text-slate font-normal text-[17px]">Chương này chưa có câu hỏi nào.</p>
        </div>
      </div>
    );
  }

  // If the user has completed all questions
  if (!currentQuestion && queue.length === 0) {
    return (
      <div className="max-w-2xl mx-auto mt-8 w-full px-5">
        <div className="bg-canvas rounded-2xl border border-hairline p-10 text-center shadow-[0_4px_24px_rgba(0,0,0,0.04)] animate-in fade-in zoom-in duration-500">
          <div className="w-16 h-16 bg-semantic-success/10 text-semantic-success rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-[28px] tracking-[0.36px] font-bold text-ink mb-2">Tuyệt vời!</h2>
          <p className="text-slate mb-8 text-[17px] leading-[22px] tracking-[-0.41px]">Bạn đã hoàn thành nắm vững tất cả {totalQuestions} câu hỏi của {chapter.chapter_title}.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 space-x-0">
            <button 
              onClick={onBack}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-[17px] font-semibold rounded-xl text-white bg-primary active:bg-primary-pressed transition"
            >
              Chọn chương khác
            </button>
            <button 
              onClick={() => {
                // Restart
                const initialQueue = [...chapter.questions];
                setQueue(initialQueue);
                setCurrentQuestion(initialQueue[0]);
                setMasteredCount(0);
                setSelectedOption(null);
                setIsCorrect(null);
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 text-[17px] font-semibold rounded-xl text-primary bg-primary/10 active:bg-primary/20 transition"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Làm lại từ đầu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto w-full px-4 sm:px-0">
      {currentQuestion && (
        <>
          {/* Question Meta */}
          <div className="flex items-center justify-between mb-6 pt-2">
            <button onClick={onBack} className="flex items-center text-primary active:opacity-50 transition-opacity md:hidden group">
              <ArrowLeft className="w-6 h-6 mr-1" />
              <span className="text-[17px] font-medium group-active:text-primary-pressed">Trở lại</span>
            </button>
            <span className="text-slate font-medium text-[15px] tracking-[-0.24px] ml-auto md:ml-0">
              {totalQuestions - queue.length + 1} của {totalQuestions}
            </span>
          </div>

          <div className="bg-canvas rounded-2xl p-5 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.04)] mb-24 md:mb-10">
            {/* Question Text */}
            <h1 className="text-[22px] sm:text-[24px] font-semibold leading-[28px] sm:leading-[32px] mb-8 text-ink tracking-[0.35px]">
              <span className="inline-block text-primary font-bold mr-2 tabular-nums">
                {currentQuestion.id}.
              </span>
              {currentQuestion.content}
            </h1>

            {/* Answer Options */}
            <div className="space-y-3">
              {Object.entries(currentQuestion.options).map(([key, text]) => {
                if (!text) return null;
                
                const isSelected = selectedOption === key;
                const correctKey = currentQuestion.correct_answer?.trim().toUpperCase();
                const isCorrectAnswerOption = key.toUpperCase() === correctKey;
                
                let buttonClass = "w-full text-left px-5 py-[14px] rounded-xl border transition-all flex items-center gap-3 group bg-canvas active:scale-[0.98] ";
                let circleClass = "w-[30px] h-[30px] rounded-full flex items-center justify-center text-[15px] font-semibold flex-shrink-0 transition-colors ";
                let textClass = "text-[17px] leading-[22px] tracking-[-0.41px] flex-1 ";
                
                if (selectedOption) {
                  // After an option is selected, show results
                  if (isSelected && isCorrect) {
                     buttonClass += "border-semantic-success bg-semantic-success/5 shadow-sm";
                     circleClass += "bg-semantic-success text-white";
                     textClass += "text-ink font-medium";
                  } else if (isSelected && !isCorrect) {
                     buttonClass += "border-semantic-error bg-semantic-error/5 shadow-sm";
                     circleClass += "bg-semantic-error text-white";
                     textClass += "text-ink font-medium";
                  } else if (isCorrectAnswerOption) {
                     buttonClass += "border-semantic-success border-opacity-50";
                     circleClass += "border-[1.5px] border-semantic-success text-semantic-success bg-canvas";
                     textClass += "text-ink";
                  } else {
                     buttonClass += "border-hairline opacity-50 pointer-events-none";
                     circleClass += "border border-hairline text-steel";
                     textClass += "text-slate";
                  }
                } else {
                  // Interactive state before selection
                  buttonClass += "border-hairline active:bg-surface-soft shadow-[0_1px_2px_rgba(0,0,0,0.02)]";
                  circleClass += "border border-hairline text-slate";
                  textClass += "text-charcoal";
                }

                return (
                  <button 
                    key={key} 
                    className={buttonClass}
                    onClick={() => handleSelectOption(key)}
                    disabled={!!selectedOption}
                  >
                    <span className={circleClass}>{key}</span>
                    <span className={textClass}>{text}</span>
                    
                    {/* Result Icons */}
                    {selectedOption && isCorrectAnswerOption && (
                       <div className="ml-auto text-semantic-success shrink-0">
                         <CheckCircle2 className="w-[22px] h-[22px]" />
                       </div>
                    )}
                    {selectedOption && isSelected && !isCorrect && (
                       <div className="ml-auto text-semantic-error shrink-0">
                         <XCircle className="w-[22px] h-[22px]" />
                       </div>
                    )}
                  </button>
                );
              })}
            </div>

            {currentQuestion.chapterId && currentQuestion.chapterId > 0 && currentQuestion.chapterId < 100 && (
              <div className="mt-6 pt-4 border-t border-hairline flex flex-col items-center">
                <p className="text-sm text-slate mb-3">Câu này khó? Ôn lại kiến thức chương {currentQuestion.chapterId}</p>
                <button
                  onClick={() => {
                    setCurrentPdfUrl(`/slide/c${currentQuestion.chapterId}.pdf`);
                    setIsPdfModalOpen(true);
                  }}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl font-semibold text-[15px] active:scale-[0.98] transition-all"
                >
                  <Presentation className="w-5 h-5" />
                  Xem Giáo Trình (Chương {currentQuestion.chapterId})
                </button>
              </div>
            )}
          </div>

          <PdfViewerModal
            isOpen={isPdfModalOpen}
            onClose={() => setIsPdfModalOpen(false)}
            fileUrl={currentPdfUrl}
            title={`Giáo Trình Chương ${currentQuestion.chapterId}`}
          />

          {/* Feedback Bar */}
          {selectedOption && (
            <div className="fixed bottom-[calc(env(safe-area-inset-bottom,16px)+16px)] left-4 right-4 md:static md:bottom-auto md:left-auto md:right-auto bg-canvas/80 backdrop-blur-xl saturate-150 rounded-[18px] p-4 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.12)] border border-hairline/50 animate-in slide-in-from-bottom-8 duration-300 z-50 md:mt-2">
              <div className="flex flex-col ml-1">
                {isCorrect ? (
                  <>
                    <span className="text-semantic-success font-semibold text-[17px] tracking-[-0.41px] flex items-center gap-1.5">
                      Đưa vào trí nhớ
                    </span>
                    <span className="text-slate text-[14px] font-normal leading-tight mt-0.5">Tiếp tục phát huy!</span>
                  </>
                ) : (
                  <>
                    <span className="text-ink font-semibold text-[17px] tracking-[-0.41px] flex items-center gap-1.5">
                      Sẽ lặp lại
                    </span>
                    <span className="text-slate text-[14px] font-normal leading-tight mt-0.5">Học từ sai lầm là tốt nhất.</span>
                  </>
                )}
              </div>
              <div className="w-8 h-8 rounded-full border-[2px] border-hairline border-t-slate animate-spin"></div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
