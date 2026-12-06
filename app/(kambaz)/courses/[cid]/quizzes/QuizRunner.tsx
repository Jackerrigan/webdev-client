"use client";

import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import {
  Attempt,
  Question,
  Quiz,
  quizPoints,
} from "@/app/(kambaz)/store/quizzesStore";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import * as client from "./client";
import { availability } from "./utils";

type Answers = Record<string, unknown>;

// Same rules as the server's grade() so a preview matches a real attempt.
function grade(quiz: Quiz, answers: Answers) {
  let score = 0;
  const results: Record<string, boolean> = {};
  for (const q of quiz.questions) {
    const a = answers[q._id];
    let ok = false;
    if (q.type === "MULTIPLE_CHOICE") ok = a === q.correctChoice;
    if (q.type === "TRUE_FALSE") ok = a === q.correctBool;
    if (q.type === "FILL_BLANK")
      ok =
        typeof a === "string" &&
        q.blanks.some((b) => b.trim().toLowerCase() === a.trim().toLowerCase());
    results[q._id] = ok;
    if (ok) score += q.points;
  }
  return { score, results };
}

const shuffled = <T,>(arr: T[]) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const mmss = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function QuestionBody({
  q,
  order,
  value,
  onChange,
  disabled,
  result,
  showCorrect,
}: {
  q: Question;
  order: number[];
  value: unknown;
  onChange: (v: unknown) => void;
  disabled: boolean;
  result?: boolean;
  showCorrect: boolean;
}) {
  return (
    <div className="mb-4 rounded border p-3">
      <div className="mb-2 flex justify-between">
        <strong>{q.title}</strong>
        <span className="text-sm">
          {result !== undefined && (
            <span className={result ? "text-green-700" : "text-red-600"}>
              {result ? "Correct" : "Incorrect"} ·{" "}
            </span>
          )}
          {q.points} pts
        </span>
      </div>
      {/* Question HTML is authored by faculty in the quiz editor. */}
      <div dangerouslySetInnerHTML={{ __html: q.text }} className="mb-2" />

      {q.type === "MULTIPLE_CHOICE" &&
        order.map((i) => (
          <label key={i} className="mb-1 flex items-center gap-2">
            <input
              type="radio"
              name={q._id}
              disabled={disabled}
              checked={value === i}
              onChange={() => onChange(i)}
            />
            {q.choices[i]}
            {showCorrect && i === q.correctChoice && (
              <span className="text-green-700">✓</span>
            )}
          </label>
        ))}
      {q.type === "TRUE_FALSE" &&
        [true, false].map((b) => (
          <label key={String(b)} className="mb-1 flex items-center gap-2">
            <input
              type="radio"
              name={q._id}
              disabled={disabled}
              checked={value === b}
              onChange={() => onChange(b)}
            />
            {b ? "True" : "False"}
            {showCorrect && b === q.correctBool && (
              <span className="text-green-700">✓</span>
            )}
          </label>
        ))}
      {q.type === "FILL_BLANK" && (
        <>
          <input
            className="rounded border px-2 py-1.5"
            disabled={disabled}
            placeholder="Your answer"
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
          />
          {showCorrect && (
            <p className="mt-1 text-sm text-green-700">
              Accepted: {q.blanks.join(", ")}
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default function QuizRunner({
  mode,
}: {
  mode: "preview" | "take" | "results";
}) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const preview = mode === "preview";

  const [quiz, setQuiz] = useState<Quiz | null | undefined>(undefined);
  const [attempts, setAttempts] = useState<Attempt[] | undefined>(
    preview ? [] : undefined,
  );
  const [started, setStarted] = useState(false);
  const [code, setCode] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [done, setDone] = useState<{
    score: number;
    results: Record<string, boolean>;
    answerKey?: Attempt["answerKey"];
  } | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    client
      .findQuizById(qid)
      .then(setQuiz)
      .catch(() => setQuiz(null));
  }, [qid]);

  useEffect(() => {
    if (preview || !currentUser) return;
    client
      .findAttempts(qid)
      .then(setAttempts)
      .catch(() => setAttempts([]));
  }, [preview, qid, currentUser]);

  // Per-question choice order, fixed for the whole attempt.
  const orders = useMemo(() => {
    const o: Record<string, number[]> = {};
    for (const q of quiz?.questions ?? []) {
      const idx = q.choices.map((_, i) => i);
      o[q._id] = quiz?.shuffle ? shuffled(idx) : idx;
    }
    return o;
  }, [quiz]);

  const submit = async () => {
    if (!quiz || done || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      if (preview) {
        setDone(grade(quiz, answers));
      } else {
        const attempt = await client.submitAttempt(quiz._id, answers);
        setAttempts((a) => [...(a ?? []), attempt]);
        setDone({
          score: attempt.score,
          results: attempt.results,
          answerKey: attempt.answerKey,
        });
      }
    } catch {
      setError("Could not submit. You may be out of attempts.");
    }
    setSubmitting(false);
  };

  // Countdown; auto-submits at zero.
  const submitRef = useRef(submit);
  const secondsLeftRef = useRef(0);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);
  useEffect(() => {
    submitRef.current = submit;
  });
  useEffect(() => {
    if (!started || done || !quiz) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1);
      if (secondsLeftRef.current <= 1) submitRef.current();
    }, 1000);
    return () => clearInterval(timer);
  }, [started, done, quiz]);
  const back = `/courses/${cid}/quizzes/${qid}`;

  if (quiz === undefined || attempts === undefined) return <p>Loading…</p>;
  if (preview && currentUser && !isFaculty)
    return <p>Only faculty can preview quizzes.</p>;
  if (quiz === null || (!preview && !quiz.published))
    return (
      <p>
        Quiz not found or not available.{" "}
        <Link href={`/courses/${cid}/quizzes`}>Back to Quizzes</Link>
      </p>
    );

  const total = quizPoints(quiz);
  const max = quiz.multipleAttempts ? quiz.attempts : 1;
  const status = availability(quiz);
  const blocked = preview
    ? ""
    : status !== "Available"
      ? status
      : attempts.length >= max && !done
        ? "No attempts left."
        : "";
  const needsCode = !preview && quiz.accessCode !== "" && !started;
  // "results" re-opens the student's stored last attempt (read-only).
  const stored = mode === "results" ? attempts.at(-1) : undefined;
  const view =
    done ??
    (stored
      ? {
          score: stored.score,
          results: stored.results,
          answerKey: stored.answerKey,
        }
      : null);
  const shownAnswers: Answers = stored ? stored.answers : answers;
  // Preview has the full quiz; a real attempt only gets the key if allowed.
  const revealCorrect = preview || !!view?.answerKey;

  if (mode === "results" && !stored)
    return (
      <p>
        You have not taken this quiz yet. <Link href={back}>Back</Link>
      </p>
    );

  if (view) {
    return (
      <div id="wd-quiz-results" className="max-w-2xl">
        <h2 className="text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-3 text-lg">
          {preview ? "Preview score" : mode === "results" ? "Your last attempt" : "Your score"}: {view.score} / {total}
        </p>
        {quiz.questions.map((q) => (
          <QuestionBody
            key={q._id}
            q={{ ...q, ...view.answerKey?.[q._id] }}
            order={orders[q._id]}
            value={shownAnswers[q._id]}
            onChange={() => {}}
            disabled
            result={view.results[q._id]}
            showCorrect={revealCorrect}
          />
        ))}
        {stored && (
          <p className="text-sm text-neutral-600">
            Attempt {stored.attemptNumber} · submitted{" "}
            {new Date(stored.submittedAt).toLocaleString()}
          </p>
        )}
        {preview && isFaculty && (
          <Link
            href={`${back}/edit?tab=questions`}
            className="me-3 rounded bg-red-600 px-3 py-1.5 text-sm text-white no-underline"
          >
            Edit Quiz
          </Link>
        )}
        <Link href={back}>← Back to quiz</Link>
      </div>
    );
  }

  if (!started) {
    const codeOk = !needsCode || code === quiz.accessCode;
    return (
      <div id="wd-quiz-start" className="max-w-2xl">
        <h2 className="text-2xl font-semibold">
          {quiz.title} {preview && "(Preview)"}
        </h2>
        <div
          className="mb-3"
          dangerouslySetInnerHTML={{ __html: quiz.description ?? "" }}
        />
        <p>
          {quiz.questions.length} questions · {total} pts · {quiz.timeLimit}{" "}
          minutes
        </p>
        {needsCode && !blocked && (
          <input
            className="my-2 rounded border px-2 py-1.5"
            placeholder="Access code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        )}
        {blocked && <p className="text-red-600">{blocked}</p>}
        {quiz.questions.length === 0 && (
          <p className="text-neutral-600">This quiz has no questions.</p>
        )}
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            id="wd-quiz-begin"
            disabled={!!blocked || !codeOk || quiz.questions.length === 0}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:bg-neutral-300 disabled:text-neutral-600"
            onClick={() => {
              setSecondsLeft(quiz.timeLimit * 60);
              setStarted(true);
            }}
          >
            {preview ? "Start Preview" : "Begin Quiz"}
          </button>
          <Link href={back}>Cancel</Link>
        </div>
      </div>
    );
  }

  const one = quiz.oneAtATime;
  const visible = one ? [quiz.questions[index]] : quiz.questions;
  const lastIndex = quiz.questions.length - 1;
  const canGoBack = !quiz.lockAfterAnswer;

  return (
    <div id="wd-quiz-take" className="max-w-2xl">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="m-0 text-2xl font-semibold">
          {quiz.title} {preview && "(Preview)"}
        </h2>
        <span
          className={`font-mono ${secondsLeft < 60 ? "text-red-600" : ""}`}
        >
          {mmss(Math.max(secondsLeft, 0))}
        </span>
      </div>
      {preview && (
        <p className="rounded bg-yellow-100 p-2 text-sm">
          This is a preview. Nothing you do here is saved.{" "}
          <Link href={`${back}/edit?tab=questions`}>Edit Quiz</Link>
        </p>
      )}
      {one && (
        <p className="text-sm text-neutral-600">
          Question {index + 1} of {quiz.questions.length}
        </p>
      )}
      {visible.map((q) => (
        <QuestionBody
          key={q._id}
          q={q}
          order={orders[q._id]}
          value={answers[q._id]}
          onChange={(v) => setAnswers({ ...answers, [q._id]: v })}
          disabled={false}
          showCorrect={false}
        />
      ))}
      {error && <p className="text-red-600">{error}</p>}
      <div className="flex justify-between">
        <div>
          {one && index > 0 && canGoBack && (
            <button
              type="button"
              className="rounded border px-3 py-1.5 text-sm"
              onClick={() => setIndex(index - 1)}
            >
              Previous
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {one && index < lastIndex && (
            <button
              type="button"
              id="wd-quiz-next"
              className="rounded border px-3 py-1.5 text-sm"
              onClick={() => setIndex(index + 1)}
            >
              Next
            </button>
          )}
          {(!one || index === lastIndex) && (
            <button
              type="button"
              id="wd-quiz-submit"
              disabled={submitting}
              className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              onClick={submit}
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
