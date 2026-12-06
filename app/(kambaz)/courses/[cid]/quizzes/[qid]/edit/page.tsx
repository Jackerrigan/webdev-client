"use client";

import {
  Question,
  Quiz,
  quizPoints,
  useQuizzesStore,
} from "@/app/(kambaz)/store/quizzesStore";
import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import * as client from "../../client";
import RichText from "../../RichText";

const QUIZ_TYPES = [
  "Graded Quiz",
  "Practice Quiz",
  "Graded Survey",
  "Ungraded Survey",
];
const GROUPS = ["Quizzes", "Exams", "Assignments", "Project"];
const SHOW_CORRECT = ["Immediately", "After last attempt", "Never"];
const TYPE_LABEL: Record<Question["type"], string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True / False",
  FILL_BLANK: "Fill in the Blank",
};

const newQuestion = (type: Question["type"]): Question => ({
  _id: crypto.randomUUID(),
  type,
  title: "New Question",
  points: 1,
  text: "",
  choices: type === "MULTIPLE_CHOICE" ? ["", ""] : [],
  correctChoice: 0,
  correctBool: true,
  blanks: type === "FILL_BLANK" ? [""] : [],
});

const field = "w-full rounded border px-2 py-1.5";

function QuestionForm({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (q: Question) => void;
  onCancel: () => void;
}) {
  const [q, setQ] = useState(question);
  const set = (patch: Partial<Question>) => setQ({ ...q, ...patch });

  const setChoice = (i: number, v: string) =>
    set({ choices: q.choices.map((c, j) => (j === i ? v : c)) });
  const removeChoice = (i: number) => {
    const correct =
      q.correctChoice === i
        ? 0
        : q.correctChoice > i
          ? q.correctChoice - 1
          : q.correctChoice;
    set({ choices: q.choices.filter((_, j) => j !== i), correctChoice: correct });
  };
  const setBlank = (i: number, v: string) =>
    set({ blanks: q.blanks.map((b, j) => (j === i ? v : b)) });

  const error =
    q.type === "MULTIPLE_CHOICE" && q.choices.some((c) => !c.trim())
      ? "Fill in or remove empty choices."
      : q.type === "MULTIPLE_CHOICE" && q.choices.length < 2
        ? "Add at least two choices."
        : q.type === "FILL_BLANK" && q.blanks.every((b) => !b.trim())
          ? "Add at least one correct answer."
          : "";

  return (
    <div className="mb-3 rounded border bg-neutral-50 p-3">
      <div className="mb-2 flex flex-wrap gap-2">
        <input
          className={`${field} flex-1`}
          placeholder="Question title"
          value={q.title}
          onChange={(e) => set({ title: e.target.value })}
        />
        <select
          className="rounded border px-2 py-1.5"
          value={q.type}
          onChange={(e) => {
            const fresh = newQuestion(e.target.value as Question["type"]);
            setQ({ ...fresh, _id: q._id, title: q.title, points: q.points, text: q.text });
          }}
        >
          {Object.entries(TYPE_LABEL).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1">
          pts
          <input
            type="number"
            min={0}
            className="w-20 rounded border px-2 py-1.5"
            value={q.points}
            onChange={(e) => set({ points: Number(e.target.value) })}
          />
        </label>
      </div>

      <p className="mb-1 text-sm font-semibold">Question</p>
      <RichText
        key={q._id}
        value={q.text}
        onChange={(text) => set({ text })}
      />

      <p className="mb-1 mt-3 text-sm font-semibold">Answers</p>
      {q.type === "MULTIPLE_CHOICE" && (
        <div>
          {q.choices.map((c, i) => (
            <div key={i} className="mb-1 flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${q._id}`}
                checked={q.correctChoice === i}
                onChange={() => set({ correctChoice: i })}
                title="Correct answer"
              />
              <input
                className={field}
                placeholder={`Choice ${i + 1}`}
                value={c}
                onChange={(e) => setChoice(i, e.target.value)}
              />
              <button
                type="button"
                title="Remove choice"
                disabled={q.choices.length <= 2}
                className="text-red-600 disabled:opacity-30"
                onClick={() => removeChoice(i)}
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-sm text-red-600"
            onClick={() => set({ choices: [...q.choices, ""] })}
          >
            + Add choice
          </button>
          <p className="text-xs text-neutral-500">
            Select the radio button next to the correct choice.
          </p>
        </div>
      )}
      {q.type === "TRUE_FALSE" && (
        <div className="flex gap-4">
          {[true, false].map((b) => (
            <label key={String(b)} className="flex items-center gap-1">
              <input
                type="radio"
                name={`tf-${q._id}`}
                checked={q.correctBool === b}
                onChange={() => set({ correctBool: b })}
              />
              {b ? "True" : "False"}
            </label>
          ))}
          <span className="text-xs text-neutral-500">(selected = correct)</span>
        </div>
      )}
      {q.type === "FILL_BLANK" && (
        <div>
          {q.blanks.map((b, i) => (
            <div key={i} className="mb-1 flex items-center gap-2">
              <input
                className={field}
                placeholder="Possible correct answer"
                value={b}
                onChange={(e) => setBlank(i, e.target.value)}
              />
              <button
                type="button"
                title="Remove answer"
                disabled={q.blanks.length <= 1}
                className="text-red-600 disabled:opacity-30"
                onClick={() =>
                  set({ blanks: q.blanks.filter((_, j) => j !== i) })
                }
              >
                <FaTrash />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-sm text-red-600"
            onClick={() => set({ blanks: [...q.blanks, ""] })}
          >
            + Add possible answer
          </button>
          <p className="text-xs text-neutral-500">
            Matching ignores case and surrounding spaces.
          </p>
        </div>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="rounded border px-3 py-1.5 text-sm"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!!error}
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-40"
          onClick={() => onSave(q)}
        >
          Update Question
        </button>
      </div>
    </div>
  );
}

export default function QuizEditor() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const updateInStore = useQuizzesStore((s) => s.updateQuiz);

  const [quiz, setQuiz] = useState<Quiz | null | undefined>(undefined);
  const [tab, setTab] = useState<"details" | "questions">(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("tab") === "questions"
      ? "questions"
      : "details",
  );
  const [editing, setEditing] = useState<string | null>(null);
  // A brand-new question being drafted; added to the quiz only when saved.
  const [newQ, setNewQ] = useState<Question | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    client
      .findQuizById(qid)
      .then(setQuiz)
      .catch(() => setQuiz(null));
  }, [qid]);

  const listHref = `/courses/${cid}/quizzes`;

  if (currentUser && currentUser.role !== "FACULTY")
    return (
      <p>
        Only faculty can edit quizzes. <Link href={listHref}>Back</Link>
      </p>
    );
  if (quiz === undefined) return <p>Loading…</p>;
  if (quiz === null)
    return (
      <p>
        Quiz not found. <Link href={listHref}>Back to Quizzes</Link>
      </p>
    );

  const set = (patch: Partial<Quiz>) => setQuiz({ ...quiz, ...patch });
  const total = quizPoints(quiz);

  const save = async (publish: boolean) => {
    setSaving(true);
    setError("");
    try {
      const next = { ...quiz, published: publish ? true : quiz.published };
      await client.updateQuiz(next);
      updateInStore(next);
      router.push(publish ? listHref : `${listHref}/${qid}`);
    } catch {
      setError("Could not save the quiz.");
      setSaving(false);
    }
  };

  const saveQuestion = (q: Question) => {
    const exists = quiz.questions.some((x) => x._id === q._id);
    set({
      questions: exists
        ? quiz.questions.map((x) => (x._id === q._id ? q : x))
        : [...quiz.questions, q],
    });
    setEditing(null);
    setNewQ(null);
  };

  return (
    <div id="wd-quiz-editor" className="max-w-3xl">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="m-0 text-2xl font-semibold">Edit Quiz</h2>
        <span className="text-sm">
          Points: {total} · {quiz.published ? "Published" : "Not Published"}
        </span>
      </div>

      <div className="mb-4 flex gap-1 border-b">
        {(["details", "questions"] as const).map((t) => (
          <button
            key={t}
            type="button"
            id={`wd-quiz-tab-${t}`}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium ${
              tab === t
                ? "border-b-2 border-red-600 text-red-600"
                : "text-neutral-700"
            }`}
          >
            {t === "details" ? "Details" : "Questions"}
          </button>
        ))}
      </div>

      {tab === "details" && (
        <div className="grid gap-3">
          <label>
            Title
            <input
              id="wd-quiz-title"
              className={field}
              value={quiz.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </label>
          <div>
            <p className="mb-1">Description</p>
            <RichText
              id="wd-quiz-description"
              value={quiz.description ?? ""}
              onChange={(description) => set({ description })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Quiz Type
              <select
                className={field}
                value={quiz.type}
                onChange={(e) => set({ type: e.target.value })}
              >
                {QUIZ_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Assignment Group
              <select
                className={field}
                value={quiz.group}
                onChange={(e) => set({ group: e.target.value })}
              >
                {GROUPS.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Time Limit (minutes)
              <input
                type="number"
                min={1}
                className={field}
                value={quiz.timeLimit}
                onChange={(e) => set({ timeLimit: Number(e.target.value) })}
              />
            </label>
            <label>
              Show Correct Answers
              <select
                className={field}
                value={quiz.showCorrect}
                onChange={(e) => set({ showCorrect: e.target.value })}
              >
                {SHOW_CORRECT.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              Access Code
              <input
                className={field}
                value={quiz.accessCode}
                onChange={(e) => set({ accessCode: e.target.value })}
              />
            </label>
            <div className="flex items-end gap-2">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={quiz.multipleAttempts}
                  onChange={(e) => set({ multipleAttempts: e.target.checked })}
                />
                Multiple Attempts
              </label>
              {quiz.multipleAttempts && (
                <input
                  type="number"
                  min={1}
                  title="How many attempts"
                  className="w-20 rounded border px-2 py-1.5"
                  value={quiz.attempts}
                  onChange={(e) =>
                    set({ attempts: Math.max(1, Number(e.target.value)) })
                  }
                />
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-4">
            {(
              [
                ["shuffle", "Shuffle Answers"],
                ["oneAtATime", "One Question at a Time"],
                ["webcam", "Webcam Required"],
                ["lockAfterAnswer", "Lock Questions After Answering"],
              ] as const
            ).map(([k, label]) => (
              <label key={k} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={quiz[k]}
                  onChange={(e) => set({ [k]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["due", "Due"],
                ["available", "Available from"],
                ["until", "Until"],
              ] as const
            ).map(([k, label]) => (
              <label key={k}>
                {label}
                <input
                  type="datetime-local"
                  className={field}
                  value={quiz[k] ?? ""}
                  onChange={(e) => set({ [k]: e.target.value })}
                />
              </label>
            ))}
          </div>
        </div>
      )}

      {tab === "questions" && (
        <div id="wd-quiz-questions">
          <p className="mb-2 font-semibold">Points: {total}</p>
          {quiz.questions.length === 0 && !newQ && (
            <p className="text-neutral-600">No questions yet.</p>
          )}
          {quiz.questions.map((q, i) =>
            editing === q._id ? (
              <QuestionForm
                key={q._id}
                question={q}
                onSave={saveQuestion}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div
                key={q._id}
                className="mb-2 flex items-center justify-between rounded border p-2"
              >
                <div>
                  <strong>
                    {i + 1}. {q.title}
                  </strong>{" "}
                  <span className="text-sm text-neutral-600">
                    · {TYPE_LABEL[q.type]} · {q.points} pts
                  </span>
                </div>
                <div className="flex gap-2 text-sm">
                  <button
                    type="button"
                    className="rounded border px-2 py-1"
                    onClick={() => setEditing(q._id)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="rounded border px-2 py-1 text-red-600"
                    onClick={() =>
                      set({
                        questions: quiz.questions.filter(
                          (x) => x._id !== q._id,
                        ),
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ),
          )}
          {newQ && (
            <QuestionForm
              key={newQ._id}
              question={newQ}
              onSave={saveQuestion}
              onCancel={() => setNewQ(null)}
            />
          )}
          {!editing && !newQ && (
            <button
              id="wd-add-question"
              type="button"
              className="mt-2 flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
              onClick={() => {
                setNewQ(newQuestion("MULTIPLE_CHOICE"));
              }}
            >
              <FaPlus /> New Question
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-3 text-red-600">{error}</p>}
      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <Link
          href={listHref}
          className="rounded border px-3 py-1.5 text-sm text-neutral-900 no-underline"
        >
          Cancel
        </Link>
        <button
          type="button"
          disabled={saving}
          className="rounded border px-3 py-1.5 text-sm"
          onClick={() => save(false)}
        >
          Save
        </button>
        <button
          type="button"
          disabled={saving}
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={() => save(true)}
        >
          Save &amp; Publish
        </button>
      </div>
    </div>
  );
}
