"use client";

import { Attempt, Quiz, quizPoints } from "@/app/(kambaz)/store/quizzesStore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FaBan, FaCheckCircle, FaEllipsisV, FaRocket } from "react-icons/fa";
import * as client from "./client";
import { availability, dueText } from "./utils";

export default function QuizItem({
  quiz,
  cid,
  isFaculty,
  onTogglePublish,
  onDelete,
}: {
  quiz: Quiz;
  cid: string;
  isFaculty: boolean;
  onTogglePublish: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastAttempt, setLastAttempt] = useState<Attempt | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Students: load their own attempts and keep the last one for the score.
  useEffect(() => {
    if (isFaculty) return;
    client
      .findAttempts(quiz._id)
      .then((attempts) => setLastAttempt(attempts.at(-1) ?? null))
      .catch(() => setLastAttempt(null));
  }, [isFaculty, quiz._id]);

  // Close the menu when clicking anywhere outside it.
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  const total = quizPoints(quiz);
  const detailsHref = `/courses/${cid}/quizzes/${quiz._id}`;

  return (
    <li className="wd-quiz-list-item flex items-start gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
      <FaRocket className="mt-1 shrink-0 text-xl text-green-700" />

      <div className="grow">
        <Link
          href={detailsHref}
          className="wd-quiz-link font-semibold text-neutral-900 no-underline"
        >
          {quiz.title}
        </Link>
        <div className="mt-1 text-sm text-neutral-600">
          <strong>{availability(quiz)}</strong> | {dueText(quiz)} | {total} pts
          | {quiz.questions.length}{" "}
          {quiz.questions.length === 1 ? "Question" : "Questions"}
          {!isFaculty && lastAttempt && (
            <>
              {" "}
              | Score: {lastAttempt.score}/{total}
            </>
          )}
        </div>
      </div>

      {isFaculty ? (
        <>
          <button
            type="button"
            aria-label={quiz.published ? "Unpublish quiz" : "Publish quiz"}
            title={quiz.published ? "Published" : "Unpublished"}
            className="self-center text-xl"
            onClick={onTogglePublish}
          >
            {quiz.published ? (
              <FaCheckCircle className="text-green-600" />
            ) : (
              <FaBan className="text-neutral-400" />
            )}
          </button>

          <div className="relative self-center" ref={menuRef}>
            <button
              type="button"
              aria-label="Quiz menu"
              className="px-2 py-1"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <FaEllipsisV />
            </button>
            {menuOpen && (
              <ul className="absolute right-0 z-10 m-0 mt-1 w-36 list-none rounded border bg-white p-0 shadow">
                <li>
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left hover:bg-neutral-100"
                    onClick={() => {
                      setMenuOpen(false);
                      router.push(`${detailsHref}/edit`);
                    }}
                  >
                    Edit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left hover:bg-neutral-100"
                    onClick={() => {
                      setMenuOpen(false);
                      if (window.confirm(`Delete "${quiz.title}"?`)) onDelete();
                    }}
                  >
                    Delete
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="w-full px-3 py-2 text-left hover:bg-neutral-100"
                    onClick={() => {
                      setMenuOpen(false);
                      onTogglePublish();
                    }}
                  >
                    {quiz.published ? "Unpublish" : "Publish"}
                  </button>
                </li>
              </ul>
            )}
          </div>
        </>
      ) : (
        <FaCheckCircle className="self-center text-xl text-green-600" />
      )}
    </li>
  );
}
