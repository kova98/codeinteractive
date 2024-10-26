export interface Part {
  canRun: boolean;
  value: number;
  chapter: number;
  label: string;
  comp: React.ReactElement;
  openFile?: string;
}
