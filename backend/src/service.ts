import { AcademicRepository } from './repo.js';
import { Course, CreateCourseInput, Enrollment, ID, Student, Teacher } from './models.js';

export class AcademicService {
  constructor(private repo: AcademicRepository) {}

  async createTeacher(name: string): Promise<Teacher> {
    // 创建教师：去除空白并校验必填
    if (!name.trim()) throw new Error('Teacher name required');
    return this.repo.createTeacher(name.trim());
  }

  async updateTeacher(id: ID, name: string): Promise<Teacher> {
    // 更新教师：同样校验非空名称
    if (!name.trim()) throw new Error('Teacher name required');
    return this.repo.updateTeacher(id, name.trim());
  }

  async deleteTeacher(id: ID): Promise<void> {
    // 删除教师：直接委托仓库，级联清理由数据库负责
    return this.repo.deleteTeacher(id);
  }

  async listTeachers(): Promise<Teacher[]> {
    // 列出教师
    return this.repo.listTeachers();
  }

  async createStudent(name: string): Promise<Student> {
    // 创建学生：去除空白并校验必填
    if (!name.trim()) throw new Error('Student name required');
    return this.repo.createStudent(name.trim());
  }

  async listStudents(): Promise<Student[]> {
    // 列出学生
    return this.repo.listStudents();
  }

  async updateStudent(id: ID, name: string): Promise<Student> {
    // 更新学生：校验非空名称
    if (!name.trim()) throw new Error('Student name required');
    return this.repo.updateStudent(id, name.trim());
  }

  async deleteStudent(id: ID): Promise<void> {
    // 删除学生：委托仓库，级联清理由数据库负责
    return this.repo.deleteStudent(id);
  }

  async createCourse(input: CreateCourseInput): Promise<Course> {
    // 创建课程：标题必填、容量必须为正数
    if (!input.title.trim()) throw new Error('Course title required');
    if (input.capacity <= 0) throw new Error('Capacity must be positive');
    return this.repo.createCourse({ ...input, title: input.title.trim() });
  }

  async listCourses(): Promise<Course[]> {
    // 列出课程
    return this.repo.listCourses();
  }

  async updateCourse(id: ID, input: Partial<CreateCourseInput>): Promise<Course> {
    // 更新课程：若提供标题则需非空，若提供容量则需为正
    if (input.title !== undefined && !input.title.trim()) throw new Error('Course title required');
    if (input.capacity !== undefined && input.capacity <= 0) throw new Error('Capacity must be positive');
    return this.repo.updateCourse(id, { ...input, title: input.title?.trim() });
  }

  async deleteCourse(id: ID): Promise<void> {
    // 删除课程
    return this.repo.deleteCourse(id);
  }

  async enroll(studentId: ID, courseId: ID): Promise<Enrollment> {
    // 学生选课：容量与重复校验在仓库中完成，确保单次数据库往返
    return this.repo.enroll(studentId, courseId);
  }

  async listEnrollments(): Promise<Enrollment[]> {
    // 列出选课记录
    return this.repo.listEnrollments();
  }

  async deleteEnrollment(id: ID): Promise<void> {
    // 删除选课记录
    return this.repo.deleteEnrollment(id);
  }
}
