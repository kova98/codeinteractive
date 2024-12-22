export const getApiUrl = (username: string) => {
  const url = process.env.NEXT_PUBLIC_API_URL;
  return process.env.NODE_ENV === 'production' ? `https://${username}.${url}` : `http://${username}.${url}`;
  // eg. https://username.be.codeinteractive.com
};

export const getDriverUrl = (username: string) => {
  const api = getApiUrl(username);
  return `${api}/driver`;
};

export const getOrchUrl = () => {
  return process.env.NODE_ENV === 'production'
    ? `https://localhost.${process.env.NEXT_PUBLIC_API_URL}`
    : `http://${process.env.NEXT_PUBLIC_API_URL}`;
};

export interface RunCommandRequest {
  user: string;
  courseId: string;
  command: string[];
}

export const run = async (req: RunCommandRequest): Promise<string | { error: string }> => {
  const url = getDriverUrl(req.user);

  try {
    const response = await fetch(`${url}/run-cmd`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req),
    });

    if (!response.ok) {
      const errorDetails = await response.text(); // Attempt to capture server response
      throw new Error(`HTTP Error: ${response.status} ${response.statusText} - ${errorDetails}`);
    }

    const result = await response.text();
    return result;
  } catch (err) {
    console.error('Error during run command:', err);
    return { error: 'Could not run the command. Please try again later.' };
  }
};

export interface ChangeStepRequest {
  user: string;
  courseId: string;
  courseStep: string;
  openFile: string;
}

export const changeStep = async (req: ChangeStepRequest): Promise<void> => {
  const url = getDriverUrl(req.user);
  await fetch(`${url}/change-step`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req),
  });
};

export interface StartRequest {
  userId: string;
  courseId: string;
}

export const start = async (req: StartRequest): Promise<void> => {
  const url = getOrchUrl();
  await fetch(`${url}/start`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req),
  });
};

class InitCourseRequest {
  course: string;
  user: string;
}

export const initCourse = async (req: InitCourseRequest): Promise<void> => {
  const url = getDriverUrl(req.user);
  await fetch(`${url}/init-course`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(req),
  });
};
