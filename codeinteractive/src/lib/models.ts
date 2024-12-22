export enum CheckType {
  OutputContains = 'OutputContains',
  TestPasses = 'TestPasses',
}

export interface Check {
  type?: CheckType;
  value?: string;
  message?: string;
}

export interface Step {
  canRun: boolean;
  id: number;
  part: number;
  chapter: number;
  label: string;
  openFile?: string;
  submitCmd?: string[];
  checks?: Check[];
}

export interface Chapter {
  value: number;
  label: string;
}
