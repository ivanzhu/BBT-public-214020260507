import { Course, CreateCourseInput, Enrollment, ID, Student, Teacher } from './models.js';

// 仓库接口：定义所有持久化操作
export interface AcademicRepository {
  createTeacher(name: string): Promise<Teacher>;
  listTeachers(): Promise<Teacher[]>;
  updateTeacher(id: ID, name: string): Promise<Teacher>;
  deleteTeacher(id: ID): Promise<void>;
  createStudent(name: string): Promise<Student>;
  listStudents(): Promise<Student[]>;
  updateStudent(id: ID, name: string): Promise<Student>;
  deleteStudent(id: ID): Promise<void>;
  createCourse(input: CreateCourseInput): Promise<Course>;
  listCourses(): Promise<Course[]>;
  updateCourse(id: ID, input: Partial<CreateCourseInput>): Promise<Course>;
  deleteCourse(id: ID): Promise<void>;
  enroll(studentId: ID, courseId: ID): Promise<Enrollment>;
  listEnrollments(): Promise<Enrollment[]>;
  deleteEnrollment(id: ID): Promise<void>;
  countEnrollments(courseId: ID): Promise<number>;
}

export class InMemoryAcademicRepository implements AcademicRepository {
  private teachers: Teacher[] = [];
  private students: Student[] = [];
  private courses: Course[] = [];
  private enrollments: Enrollment[] = [];
  private nextId = 1;

  // 生成自增 ID
  private genId(): ID {
    return this.nextId++;
  }

  async createTeacher(name: string): Promise<Teacher> {
    // 创建教师并存入内存数组
    const teacher = { id: this.genId(), name };
    this.teachers.push(teacher);
    return teacher;
  }

  async listTeachers(): Promise<Teacher[]> {
    // 返回教师列表的拷贝，防止外部修改
    return [...this.teachers];
  }

  async updateTeacher(id: ID, name: string): Promise<Teacher> {
    // 更新教师名称，若不存在抛错
    const teacher = this.teachers.find((t) => t.id === id);
    if (!teacher) throw new Error('Teacher not found');
    teacher.name = name;
    return teacher;
  }

  async deleteTeacher(id: ID): Promise<void> {
    // 删除教师，并级联删除该教师的课程与相关选课
    this.teachers = this.teachers.filter((t) => t.id !== id);
    const removedCourseIds = this.courses.filter((c) => c.teacherId === id).map((c) => c.id);
    this.courses = this.courses.filter((c) => c.teacherId !== id);
    this.enrollments = this.enrollments.filter((e) => !removedCourseIds.includes(e.courseId));
  }

  async createStudent(name: string): Promise<Student> {
    // 创建学生
    const student = { id: this.genId(), name };
    this.students.push(student);
    return student;
  }

  async listStudents(): Promise<Student[]> {
    // 返回学生列表的拷贝
    return [...this.students];
  }

  async updateStudent(id: ID, name: string): Promise<Student> {
    // 更新学生名称
    const student = this.students.find((s) => s.id === id);
    if (!student) throw new Error('Student not found');
    student.name = name;
    return student;
  }

  async deleteStudent(id: ID): Promise<void> {
    // 删除学生，并删除其选课记录
    this.students = this.students.filter((s) => s.id !== id);
    this.enrollments = this.enrollments.filter((e) => e.studentId !== id);
  }

  async createCourse(input: CreateCourseInput): Promise<Course> {
    // 创建课程
    const course: Course = { id: this.genId(), ...input };
    this.courses.push(course);
    return course;
  }

  async listCourses(): Promise<Course[]> {
    // 返回课程列表
    return [...this.courses];
  }

  async updateCourse(id: ID, input: Partial<CreateCourseInput>): Promise<Course> {
    // 更新课程，未找到则抛错
    const course = this.courses.find((c) => c.id === id);
    if (!course) throw new Error('Course not found');
    Object.assign(course, input);
    return course;
  }

  async deleteCourse(id: ID): Promise<void> {
    // 删除课程，并删除相关选课记录
    this.courses = this.courses.filter((c) => c.id !== id);
    this.enrollments = this.enrollments.filter((e) => e.courseId !== id);
  }

  async countEnrollments(courseId: ID): Promise<number> {
    // 统计课程的选课人数
    return this.enrollments.filter((e) => e.courseId === courseId).length;
  }

  async enroll(studentId: ID, courseId: ID): Promise<Enrollment> {
    // 选课：检查课程与学生存在性、容量与重复选课
    const course = this.courses.find((c) => c.id === courseId);
    if (!course) {
      throw new Error('Course not found');
    }
    if (!this.students.some((s) => s.id === studentId)) {
      throw new Error('Student not found');
    }
    const count = await this.countEnrollments(courseId);
    if (count >= course.capacity) {
      throw new Error('Course is full');
    }
    if (this.enrollments.some((e) => e.courseId === courseId && e.studentId === studentId)) {
      throw new Error('Already enrolled');
    }
    const enrollment: Enrollment = { id: this.genId(), studentId, courseId };
    this.enrollments.push(enrollment);
    return enrollment;
  }

  async listEnrollments(): Promise<Enrollment[]> {
    // 返回选课列表
    return [...this.enrollments];
  }

  async deleteEnrollment(id: ID): Promise<void> {
    // 删除选课记录
    this.enrollments = this.enrollments.filter((e) => e.id !== id);
  }
}
