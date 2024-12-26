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
}

export interface Chapter {
  value: number;
  label: string;
}
