"use client";

import { useAccountContext } from "@/app/(kambaz)/account/AccountContext";
import { Quiz, useQuizzesStore } from "@/app/(kambaz)/store/quizzesStore";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import * as client from "./client";
import QuizItem from "./QuizItem";

type SortKey = "title" | "due" | "available";

// Quizzes with no date sort last.
const time = (s?: string) =>
  s ? new Date(s).getTime() : Number.MAX_SAFE_INTEGER;

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";
  const { quizzes, setQuizzes, addQuiz, updateQuiz, deleteQuiz } =
    useQuizzesStore();
  const [sortBy, setSortBy] = useState<SortKey>("available");
  const [error, setError] = useState("");

  useEffect(() => {
    client
      .findQuizzesForCourse(cid)
      .then(setQuizzes)
      .catch((err) => {
        console.error("Failed to load quizzes", err);
        setQuizzes([]);
      });
  }, [cid, setQuizzes]);

  const onAddQuiz = async () => {
    try {
      setError("");
      const created = await client.createQuizForCourse(cid);
      addQuiz(created);
      router.push(`/courses/${cid}/quizzes/${created._id}/edit`);
    } catch {
      setError("Could not create the quiz. Are you signed in as faculty?");
    }
  };

  const onTogglePublish = async (quiz: Quiz) => {
    try {
      setError("");
      const next = { ...quiz, published: !quiz.published };
      await client.updateQuiz(next);
      updateQuiz(next);
    } catch {
      setError("Could not update the quiz.");
    }
  };

  const onDelete = async (quiz: Quiz) => {
    try {
      setError("");
      await client.deleteQuiz(quiz._id);
      deleteQuiz(quiz._id);
    } catch {
      setError("Could not delete the quiz.");
    }
  };

  // This course only, students see published quizzes only, sorted copy.
  const visible = quizzes
    .filter((q) => q.course === cid && (isFaculty || q.published))
    .sort((a, b) =>
      sortBy === "title"
        ? a.title.localeCompare(b.title)
        : time(a[sortBy]) - time(b[sortBy]),
    );

  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <label className="text-sm">
          Sort by{" "}
          <select
            id="wd-quiz-sort"
            className="rounded border px-2 py-1.5"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
          >
            <option value="available">Available date</option>
            <option value="due">Due date</option>
            <option value="title">Name</option>
          </select>
        </label>
        {isFaculty && (
          <button
            id="wd-add-quiz"
            type="button"
            onClick={onAddQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>

      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}

      <h3 className="mb-3 rounded bg-neutral-200 p-3 text-lg">Quizzes</h3>

      {visible.length === 0 ? (
        <p id="wd-no-quizzes" className="text-neutral-600">
          {isFaculty
            ? "No quizzes yet. Click the + Quiz button to add one."
            : "No quizzes are available yet."}
        </p>
      ) : (
        <ul id="wd-quiz-list" className="m-0 list-none space-y-3 p-0">
          {visible.map((quiz) => (
            <QuizItem
              key={quiz._id}
              quiz={quiz}
              cid={cid}
              isFaculty={isFaculty}
              onTogglePublish={() => onTogglePublish(quiz)}
              onDelete={() => onDelete(quiz)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
