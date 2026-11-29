import { v4 as uuidv4 } from "uuid";
export default function EnrollmentsDao(db) {
  function enrollUserInCourse(userId, courseId) {
    db.enrollments = [
      ...db.enrollments,
      { _id: uuidv4(), user: userId, course: courseId },
    ];
  }
  return { enrollUserInCourse };
}
