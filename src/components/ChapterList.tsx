import React from 'react';
import { Chapter } from '../types';

interface Props {
  chapters: Chapter[];
  onSelectChapter: (chapter: Chapter) => void;
  selectedChapter?: Chapter | null;
}

export default function ChapterList({ chapters, onSelectChapter, selectedChapter }: Props) {
  return (
    <nav className="flex flex-col w-full bg-canvas rounded-[10px] sm:rounded-lg overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
      {chapters.map((chapter, index) => (
        <div 
          key={chapter.chapter}
          onClick={() => onSelectChapter(chapter)}
          className={`relative pl-4 pr-4 py-[14px] cursor-pointer flex items-center justify-between transition-colors active:bg-surface-soft ${selectedChapter?.chapter === chapter.chapter ? 'bg-primary/5' : 'bg-transparent hover:bg-surface-soft/50'}`}
        >
          <span className={`text-[15px] uppercase leading-[20px] ${selectedChapter?.chapter === chapter.chapter ? 'font-semibold text-primary' : 'font-medium text-ink'} line-clamp-2 pr-2`}>
            {chapter.chapter_title?.replace(/^CHƯƠNG\s*\d+[\s:\-.]*/i, '')}
          </span>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className={`font-normal text-[17px] tracking-[-0.41px] ${selectedChapter?.chapter === chapter.chapter ? 'text-primary' : 'text-slate'}`}>
              {chapter.questions?.length || 0}
            </span>
            <svg width="9" height="14" viewBox="0 0 9 14" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-30">
              <path d="M1.5 1.5L7.5 7L1.5 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          {/* Custom bottom divider to simulate iOS inset separator */}
          {index !== chapters.length - 1 && (
            <div className="absolute left-4 right-0 bottom-0 h-[1px] bg-hairline" />
          )}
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
