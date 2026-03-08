// src/app/api.ts

const API_BASE_URL = "http://localhost:5000";

// -------- Resume Analyzer --------

export const analyzeResume = async (file: File, jobDescription: string) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("jobDescription", jobDescription);

  const response = await fetch(`${API_BASE_URL}/api/analyze-upload`, {
    method: "POST",
    body: formData,
  });

  const text = await response.text();
  let data: unknown;
  try {
    data = text && text.trim().startsWith("{") ? JSON.parse(text) : null;
  } catch {
    throw new Error("Server returned invalid response. Is the backend running on port 5000?");
  }
  if (data === null && text) {
    throw new Error("Server returned invalid response. Is the backend running on port 5000?");
  }
  if (data === null) {
    data = {};
  }

  const json = data as { success?: boolean; data?: unknown; error?: string };
  if (!response.ok) {
    throw new Error(json.error || "Analysis failed");
  }
  if (!json.success || !json.data) {
    throw new Error(json.error || "Analysis failed");
  }
  return json;
};

export const getLatestAnalysis = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/dashboard/latest`);
    if (!response.ok) return null;
    return await response.json();
  } catch (error) {
    console.error("Dashboard Fetch Error:", error);
    return null;
  }
};

// -------- Interview --------

export async function startInterview() {
  const res = await fetch(`${API_BASE_URL}/api/interview/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.success) {
    throw new Error(json.error || "Failed to start interview");
  }

  return json as {
    success: boolean;
    sessionId: string;
    data: {
      score: number;
      strengths: string[];
      improvements: string[];
      nextQuestion: string;
    };
  };
}

export async function sendInterviewMessage(sessionId: string, message: string) {
  const res = await fetch(`${API_BASE_URL}/api/interview/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok || !json.success) {
    throw new Error(json.error || "Failed to send interview message");
  }

  return json as {
    success: boolean;
    data: {
      score: number;
      strengths: string[];
      improvements: string[];
      nextQuestion: string;
    };
  };
}