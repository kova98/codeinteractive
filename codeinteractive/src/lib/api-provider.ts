const API_URL = 'http://localhost:8080';

export interface RunRequest {
  user: string;
  courseId: string;
  courseStep: number;
  changes: {
    fileName: string;
    content: string;
  }[];
}
export const run = async (req: RunRequest): Promise<string> => {
  const response = await fetch(`${API_URL}/run-code`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req),
  });

  return response.text();
};
