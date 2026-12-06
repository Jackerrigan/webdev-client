"use client";
import { create } from "zustand";

export type Question = {
  _id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_BLANK";
  title: string;
  points: number;
  text: string; // WYSIWYG HTML
  choices: string[];
  correctChoice: number;
  correctBool: boolean;
  blanks: string[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  type: string;
  group: string;
  shuffle: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  attempts: number;
  showCorrect: string;
  accessCode: string;
  oneAtATime: boolean;
  webcam: boolean;
  lockAfterAnswer: boolean;
  due: string;
  available: string;
  until: string;
  published: boolean;
  questions: Question[];
};

export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  answers: Record<string, unknown>;
  results: Record<string, boolean>;
  score: number;
  attemptNumber: number;
  submittedAt: string;
  // Present only when the quiz settings allow revealing correct answers.
  answerKey?: Record<
    string,
    Pick<Question, "correctChoice" | "correctBool" | "blanks">
  >;
};

type QuizzesStore = {
  quizzes: Quiz[];
  setQuizzes: (q: Quiz[]) => void;
  addQuiz: (q: Quiz) => void;
  updateQuiz: (q: Quiz) => void;
  deleteQuiz: (id: string) => void;
};

export const useQuizzesStore = create<QuizzesStore>((set) => ({
  quizzes: [],
  setQuizzes: (quizzes) => set({ quizzes }),
  addQuiz: (q) => set((s) => ({ quizzes: [...s.quizzes, q] })),
  updateQuiz: (q) =>
    set((s) => ({ quizzes: s.quizzes.map((x) => (x._id === q._id ? q : x)) })),
  deleteQuiz: (id) =>
    set((s) => ({ quizzes: s.quizzes.filter((x) => x._id !== id) })),
}));

export const quizPoints = (q: Quiz) =>
  q.questions.reduce((sum, x) => sum + x.points, 0);
