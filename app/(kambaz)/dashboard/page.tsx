"use client";

import { useEffect, useState } from "react";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import CourseCard from "./CourseCard";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [showAll, setShowAll] = useState(false);
  const { currentUser } = useAccountContext();
  const isFaculty = currentUser?.role === "FACULTY";

  const reload = async () => {
    setCourses(await client.fetchAllCourses());
    const mine = await client.findMyCourses();
    setEnrolledIds(mine.map((item: { _id: string }) => item._id));
  };

  useEffect(() => {
    client
      .fetchAllCourses()
      .then(setCourses)
      .then(() => client.findMyCourses())
      .then((mine: { _id: string }[]) => setEnrolledIds(mine.map((c) => c._id)))
      .catch(() => setEnrolledIds([]));
  }, [currentUser, setCourses]);

  const onAddCourse = async () => {
    await client.createCourse(course);
    await reload();
  };

  const onUpdateCourse = async () => {
    await client.updateCourse(course);
    await reload();
  };

  const onDeleteCourse = async (courseId: string) => {
    await client.deleteCourse(courseId);
    await reload();
  };

  // Faculty and students see only their own courses; students can browse
  // every course (Enrollments) to enroll.
  const shown =
    showAll && !isFaculty
      ? courses
      : courses.filter((c) => enrolledIds.includes(c._id));

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      {isFaculty && (
        <>
          <h5 className="flex flex-wrap items-center gap-2">
            New Course
            <button
              type="button"
              className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
              id="wd-add-new-course-click"
              onClick={onAddCourse}
            >
              Add
            </button>
            <button
              type="button"
              className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
              id="wd-update-course-click"
              onClick={onUpdateCourse}
            >
              Update
            </button>
          </h5>
          <input
            className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            value={course.name}
            onChange={(e) => setCourse({ ...course, name: e.target.value })}
            id="wd-course-name"
          />
          <textarea
            className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
            rows={3}
            value={course.description}
            onChange={(e) =>
              setCourse({ ...course, description: e.target.value })
            }
            id="wd-course-description"
          />
          <hr />
        </>
      )}
      {!isFaculty && currentUser && (
        <button
          type="button"
          id="wd-toggle-enrollments"
          className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "My Courses" : "Enrollments"}
        </button>
      )}
      <h2 id="wd-dashboard-published">
        {showAll ? "All Courses" : "My Courses"} ({shown.length})
      </h2>
      {!showAll && shown.length === 0 && (
        <p className="text-neutral-600">
          {isFaculty
            ? "You have no courses yet. Add one above."
            : "You are not enrolled in any courses. Click Enrollments to find one."}
        </p>
      )}
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {shown.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            enrolledIds={enrolledIds}
            isFaculty={isFaculty}
            showEnroll={showAll}
            onChange={reload}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
