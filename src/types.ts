import type { Question } from './data';

export type Page = 'dashboard' | 'library' | 'generate' | 'practice' | 'progress';
export type GenerationFormat = 'Lección' | 'Resumen' | 'Test' | 'Laboratorio';

export type GeneratedContent = {
  id: string;
  topic: string;
  format: GenerationFormat;
  level: string;
  title: string;
  intro: string;
  sections: { heading: string; body?: string; items?: string[] }[];
  questions?: Question[];
  sources?: { title: string; source: string; url?: string }[];
  generatedBy?: 'strata' | 'local';
};
