import { Attempt, Quiz } from "@/app/(kambaz)/store/quizzesStore";
import axios from "axios";

const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;

export const findQuizzesForCourse = async (courseId: string): Promise<Quiz[]> =>
  (await axiosWithCredentials.get(`${COURSES_API}/${courseId}/quizzes`)).data;

export const createQuizForCourse = async (
  courseId: string,
  quiz: Partial<Quiz> = {},
): Promise<Quiz> =>
  (await axiosWithCredentials.post(`${COURSES_API}/${courseId}/quizzes`, quiz))
    .data;

export const findQuizById = async (quizId: string): Promise<Quiz | null> =>
  (await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}`)).data;

export const updateQuiz = async (quiz: Quiz) =>
  (await axiosWithCredentials.put(`${QUIZZES_API}/${quiz._id}`, quiz)).data;

export const deleteQuiz = async (quizId: string) =>
  (await axiosWithCredentials.delete(`${QUIZZES_API}/${quizId}`)).data;

export const findAttempts = async (quizId: string): Promise<Attempt[]> =>
  (await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts`)).data;

export const submitAttempt = async (
  quizId: string,
  answers: Record<string, unknown>,
): Promise<Attempt> =>
  (
    await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
      answers,
    })
  ).data;
