export interface Question {
  id: number;
  chapterId?: number;
  content: string;
  options: Record<string, string>;
  correct_answer: string;
}

export interface Chapter {
  chapter: number;
  chapter_title: string;
  questions: Question[];
}
