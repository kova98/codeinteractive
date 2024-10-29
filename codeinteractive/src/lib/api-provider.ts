const API_URL = 'https://playground.rokokovac.com/codeint';

export interface RunCommandRequest {
  user: string;
  courseId: string;
  command: string[];
}

export const run = async (req: RunCommandRequest): Promise<string> => {
  const response = await fetch(`${API_URL}/run-cmd`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req),
  });

  return response.text();
};

export interface ChangeStepRequest {
  user: string;
  courseId: string;
  courseStep: string;
  openFile: string;
}

export const changeStep = async (req: ChangeStepRequest): Promise<void> => {
  await fetch(`${API_URL}/change-step`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req),
  });
};
