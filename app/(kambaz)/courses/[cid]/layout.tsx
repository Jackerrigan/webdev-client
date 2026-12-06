"use client";

import { useParams, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { FaAlignJustify } from "react-icons/fa6";
import { useCoursesStore } from "../../store/coursesStore";
import { fetchAllCourses, findMyCourses } from "../client";
import Breadcrumb from "./Breadcrumb";
import CourseNavigation from "./Navigation";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const courseId = typeof cid === "string" ? cid : "";
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const course = courses.find((c) => c._id === courseId);
  const [showCourseNav, setShowCourseNav] = useState(true);
  const router = useRouter();
  const [allowed, setAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setCourses(await fetchAllCourses());
      } catch {
        /* keep the seeded courses if the server is down */
      }
    };
    void load();
  }, [setCourses]);

  useEffect(() => {
    findMyCourses()
      .then((mine: { _id: string }[]) =>
        setAllowed(mine.some((c) => c._id === courseId)),
      )
      .catch(() => setAllowed(false));
  }, [courseId]);

  useEffect(() => {
    if (allowed === false) router.replace("/dashboard");
  }, [allowed, router]);

  if (!allowed) return null;

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
