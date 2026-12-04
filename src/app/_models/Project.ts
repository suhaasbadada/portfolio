export type Category = 'Applied AI' | 'Data & research' | 'Web apps' | 'Developer tools';
export interface Project {
  slug: string;
  name: string;
  year: number;
  category: Category;
  summary: string;
  url: string;
  source?: string;
  pictures: string[];
  captions?: string[];
  tags: string[];
  note?: string;
}
