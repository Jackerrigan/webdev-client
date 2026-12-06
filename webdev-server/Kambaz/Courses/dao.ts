import { v4 as uuidv4 } from "uuid";
import model from "./model";

export default function CoursesDao(db?: any) {
  function findAllCourses() {
    return model.find({}, { name: 1, description: 1 });
  }
  function findCoursesForEnrolledUser(userId: string) {
    const enrolledIds = (db?.enrollments ?? [])
      .filter((e: any) => e.user === userId)
      .map((e: any) => e.course);
    return model.find({ _id: { $in: enrolledIds } });
  }
  function findCourseById(courseId: string) {
    return model.findById(courseId);
  }
  function createCourse(course: any) {
    const newCourse = { ...course, _id: uuidv4() };
    return model.create(newCourse);
  }
  function deleteCourse(courseId: string) {
    return model.deleteOne({ _id: courseId });
  }
  function updateCourse(courseId: string, courseUpdates: any) {
    return model.updateOne({ _id: courseId }, { $set: courseUpdates });
  }
  return {
    findAllCourses,
    findCoursesForEnrolledUser,
    findCourseById,
    createCourse,
    deleteCourse,
    updateCourse,
  };
}
