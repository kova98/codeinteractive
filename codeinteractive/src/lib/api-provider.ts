const API_URL = 'http://localhost:5000';

// function that posts to the /compile endpoint
export const run = async (code: string): Promise<string> => {
  const response = await fetch(`${API_URL}/run`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ code }),
  });

  return response.text();
};
