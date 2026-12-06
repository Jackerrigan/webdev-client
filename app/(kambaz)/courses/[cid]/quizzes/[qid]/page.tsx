"use client";

import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import { Attempt, Quiz, quizPoints } from "@/app/(kambaz)/store/quizzesStore";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import * as client from "../client";
import { availability, formatDate } from "../utils";

const yesNo = (b: boolean) => (b ? "Yes" : "No");
const dateOrDash = (s?: string) => (s ? formatDate(new Date(s)) : "—");

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";

  // undefined = still loading, null = not found
  const [quiz, setQuiz] = useState<Quiz | null | undefined>(undefined);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [code, setCode] = useState("");

  useEffect(() => {
    client
      .findQuizById(qid)
      .then(setQuiz)
      .catch((err) => {
        console.error("Failed to load quiz", err);
        setQuiz(null);
      });
  }, [qid]);

  // Students only: load their own attempts.
  useEffect(() => {
    if (!currentUser || isFaculty) return;
    client
      .findAttempts(qid)
      .then(setAttempts)
      .catch(() => setAttempts([]));
  }, [qid, currentUser, isFaculty]);

  if (quiz === undefined) return <p>Loading…</p>;

  // Not found, or a student opening an unpublished quiz by direct URL.
  if (quiz === null || (!isFaculty && !quiz.published)) {
    return (
      <div id="wd-quiz-not-found">
        <p>Quiz not found or not available.</p>
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </div>
    );
  }

  const base = `/courses/${cid}/quizzes/${qid}`;
  const total = quizPoints(quiz);

  const rows: [string, string | number][] = [
    ["Quiz Type", quiz.type],
    ["Points", total],
    ["Assignment Group", quiz.group],
    ["Shuffle Answers", yesNo(quiz.shuffle)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", quiz.multipleAttempts ? quiz.attempts : 1],
    ["Show Correct Answers", quiz.showCorrect],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneAtATime)],
    ["Webcam Required", yesNo(quiz.webcam)],
    ["Lock Questions After Answering", yesNo(quiz.lockAfterAnswer)],
    ["Due", dateOrDash(quiz.due)],
    ["Available", dateOrDash(quiz.available)],
    ["Until", dateOrDash(quiz.until)],
  ];

  // ---- Student start rules ----
  const status = availability(quiz);
  const max = quiz.multipleAttempts ? quiz.attempts : 1;
  const used = attempts.length;
  const lastAttempt = attempts.at(-1);
  const needsCode = quiz.accessCode !== "";
  const codeOk = !needsCode || code === quiz.accessCode;

  let blockedReason = "";
  if (status !== "Available") blockedReason = status;
  else if (used >= max) blockedReason = "No attempts left.";
  else if (!codeOk) blockedReason = "Enter the access code to start.";
  const canStart = blockedReason === "";

  return (
    <div id="wd-quiz-details" className="max-w-2xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-2xl font-semibold">{quiz.title}</h2>
        {isFaculty && (
          <div className="flex gap-2">
            <Link
              id="wd-quiz-preview-btn"
              href={`${base}/preview`}
              className="rounded border px-3 py-1.5 text-sm text-neutral-900 no-underline"
            >
              Preview
            </Link>
            <Link
              id="wd-quiz-edit-btn"
              href={`${base}/edit`}
              className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white no-underline"
            >
              Edit
            </Link>
          </div>
        )}
      </div>

      {!isFaculty && (
        <div id="wd-quiz-student-panel" className="mb-4 rounded border p-3">
          <p className="mb-2">
            Attempts used: {used} of {max} · Time limit: {quiz.timeLimit}{" "}
            minutes · {quiz.questions.length}{" "}
            {quiz.questions.length === 1 ? "question" : "questions"} · {total}{" "}
            pts
          </p>
          {lastAttempt && (
            <p className="mb-2">
              Last attempt: {formatDate(new Date(lastAttempt.submittedAt))} —
              Score {lastAttempt.score}/{total}{" "}
              <Link id="wd-quiz-view-results" href={`${base}/results`}>
                View answers
              </Link>
            </p>
          )}
          {needsCode && used < max && (
            <input
              id="wd-quiz-access-code"
              className="mb-2 rounded border px-2 py-1.5"
              placeholder="Access code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          )}
          <div className="flex items-center gap-3">
            {canStart ? (
              <Link
                id="wd-quiz-start-btn"
                href={`${base}/take`}
                className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white no-underline"
              >
                Start Quiz
              </Link>
            ) : (
              <button
                id="wd-quiz-start-btn"
                type="button"
                disabled
                className="rounded bg-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-600"
              >
                Start Quiz
              </button>
            )}
            {blockedReason && (
              <span className="text-sm text-neutral-600">{blockedReason}</span>
            )}
          </div>
        </div>
      )}

      {isFaculty && (
        <table id="wd-quiz-summary" className="w-full text-sm">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-b">
                <th className="w-1/2 py-2 pr-4 text-right font-semibold">
                  {label}
                </th>
                <td className="py-2">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="mt-4">
        <Link href={`/courses/${cid}/quizzes`}>← Back to Quizzes</Link>
      </p>
    </div>
  );
}
