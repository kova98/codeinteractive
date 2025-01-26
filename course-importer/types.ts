export interface Chapter {
  value: number;
  label: string;
}

export interface Step {
  id: number;
  chapter: number;
  part: number;
  label: string;
  canRun: boolean;
  openFile: string;
  testProject: string;
  checks: any[];
}

export interface CourseMetadata {
  chapters: Chapter[];
  steps: Step[];
  repo: string;
}
