export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
}

export interface QuizResult {
  correct: boolean;
  correctIndex: number;
  explanation: string | null;
  nextChunkUnlocked: boolean;
}
