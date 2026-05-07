export type ID = number;

export interface Teacher {
  id: ID;
  name: string;
}

export interface Student {
  id: ID;
  name: string;
}

export interface Course {
  id: ID;
  title: string;
  teacherId: ID;
  capacity: number;
}

export interface Enrollment {
  id: ID;
  studentId: ID;
  courseId: ID;
}

export interface CreateCourseInput {
  title: string;
  teacherId: ID;
  capacity: number;
}
