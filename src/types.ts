export interface PoemResponse {
  poem: string;
  title: string;
  mood: string;
}

export interface GeminiError {
  message: string;
  status?: string;
}
