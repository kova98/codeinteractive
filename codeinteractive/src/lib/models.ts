export interface Step {
  canRun: boolean;
  id: number;
  part: number;
  chapter: number;
  label: string;
  comp: React.ReactElement;
  openFile?: string;
}

export interface Chapter {
  value: number;
  label: string;
}
