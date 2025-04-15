export enum CheckType {
  FileContains = 'FileContains',
  OutputContains = 'OutputContains',
  TestPasses = 'TestPasses',
}

export interface Check {
  type: CheckType;
  value?: string;
  message?: string;
  file?: string;
}

export interface Step {
  canRun: boolean;
  id: number;
  part: number;
  chapter: number;
  label: string;
  openFile: string;
  testProject: string;
  checks: Check[];
  markdown: string;
  tutorialId: string;
}

export interface Chapter {
  number: number;
  title: string;
}

export type Tutorial = {
  title: string;
  id: string;
  type: 'tutorial' | 'project' | 'course'; // categorization
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  href: string;
  chapters: { title: string; duration: number }[];
};

export type TutorialSection = {
  title: string;
  description: string;
  tutorials: Tutorial[];
};
