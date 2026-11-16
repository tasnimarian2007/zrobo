export interface ComponentChapter {
  id: string;
  title: string;
  summary?: string;
  content: string;
  image?: string;
  code?: string;
  codeLanguage?: string;
  callout?: {
    type?: "tip" | "warning" | "note" | "spec";
    title?: string;
    text: string;
  };
}

export interface ComponentItem {
  id: string;
  name: string;
  category: string;
  summary?: string;
  image?: string;
  chapters?: ComponentChapter[];
}

