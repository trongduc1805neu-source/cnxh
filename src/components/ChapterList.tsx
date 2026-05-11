import React from 'react';
import { Chapter } from '../types';

interface Props {
  chapters: Chapter[];
  onSelectChapter: (chapter: Chapter) => void;
  selectedChapter?: Chapter | null;
}

export default function ChapterList({ chapters, onSelectChapter, selectedChapter }: Props) {
  return (
    <nav className="flex flex-col w-full gap-1">
      {chapters.map((chapter, index) => (
        <div 
          key={chapter.chapter}
          onClick={() => onSelectChapter(chapter)}
          className={`px-3 py-2 cursor-pointer flex items-center justify-between transition-colors rounded-md ${selectedChapter?.chapter === chapter.chapter ? 'bg-primary/10 text-primary' : 'bg-transparent hover:bg-surface-soft text-ink'}`}
        >
          <span className={`text-[15px] font-medium leading-[20px] line-clamp-2 pr-2`}>
            {chapter.chapter_title?.replace(/^CHƯƠNG\s*\d+[\s:\-.]*/i, '')}
          </span>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`font-normal text-[14px] ${selectedChapter?.chapter === chapter.chapter ? 'text-primary' : 'text-slate'}`}>
              {chapter.questions?.length || 0}
            </span>
          </div>
        </div>
      ))}
      {(!chapters || chapters.length === 0) && (
        <div className="p-4 text-center text-[15px] text-slate">
          Chưa có dữ liệu
        </div>
      )}
    </nav>
  );
}
