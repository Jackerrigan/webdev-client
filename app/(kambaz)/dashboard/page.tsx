"use client";

import { useEffect, useState } from "react";
import * as coursesClient from "../courses/client";
import {
  type Course,
  emptyCourse,
  useCoursesStore,
} from "../store/coursesStore";
import CourseCard from "./CourseCard";

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [showAll, setShowAll] = useState(false);
  const myIds = new Set(courses.map((c) => c._id));
  const shown = showAll ? allCourses : courses;
  const addCourse = useCoursesStore((state) => state.addCourse);
  const deleteCourse = useCoursesStore((state) => state.deleteCourse);
  const updateCourse = useCoursesStore((state) => state.updateCourse);

  async function loadCourses() {
    try {
      const [mine, all] = await Promise.all([
        coursesClient.findMyCourses(),
        coursesClient.fetchAllCourses(),
      ]);
      setCourses(mine);
      setAllCourses(all);
    } catch {
      setCourses([]);
      setAllCourses([]);
    }
  }

  async function toggleEnroll(courseId: string, enrolled: boolean) {
    if (enrolled) {
      await coursesClient.unenrollFromCourse("current", courseId);
    } else {
      await coursesClient.enrollIntoCourse("current", courseId);
    }
    await loadCourses();
  }

  useEffect(() => {
    // The published list lives on Express, so the first paint requests it.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- load replaces the empty list
    void loadCourses();
  }, []);

  const onAddCourse = async () => {
    const newCourse = await client.createCourse(course);
    addCourse(newCourse);
  };

  const onUpdateCourse = async () => {
    const saved = await coursesClient.updateCourse(course);
    updateCourse(saved);
  };

  const onDeleteCourse = async (courseId: string) => {
    await coursesClient.deleteCourse(courseId);
    deleteCourse(courseId);
  };

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          onClick={addCourse}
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
        onChange={(e) => setCourse({ ...course, description: e.target.value })}
        id="wd-course-description"
      />
      <hr />
      <h2 id="wd-dashboard-published" className="flex items-center gap-3">
        {showAll ? "All" : "My"} Courses ({shown.length})
        <button
          type="button"
          id="wd-enrollments-toggle"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? "Show my courses" : "Show all courses"}
        </button>
      </h2>{" "}
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {shown.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            enrolled={myIds.has(c._id)}
            onToggleEnroll={() => toggleEnroll(c._id, myIds.has(c._id))}
            onEdit={() => setCourse(c)}
            onDelete={() => onDeleteCourse(c._id)}
          />
        ))}
      </div>
    </div>
  );
}
