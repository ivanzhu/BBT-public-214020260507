import { AcademicService } from '../src/service';
import { InMemoryAcademicRepository } from '../src/repo';

describe('AcademicService', () => {
  it('creates teacher, student, course and enrolls respecting capacity', async () => {
    const repo = new InMemoryAcademicRepository();
    const service = new AcademicService(repo);

    const teacher = await service.createTeacher('Dr. Smith');
    const studentA = await service.createStudent('Alice');
    const studentB = await service.createStudent('Bob');
    const course = await service.createCourse({ title: 'TS 101', teacherId: teacher.id, capacity: 1 });

    const enrollment = await service.enroll(studentA.id, course.id);
    expect(enrollment.courseId).toBe(course.id);
    const enrollments = await service.listEnrollments();
    expect(enrollments).toHaveLength(1);
    expect(enrollments[0].studentId).toBe(studentA.id);

    await expect(service.enroll(studentB.id, course.id)).rejects.toThrow('Course is full');
  });

  it('rejects empty names', async () => {
    const service = new AcademicService(new InMemoryAcademicRepository());
    await expect(service.createTeacher('')).rejects.toThrow('Teacher name required');
    await expect(service.createStudent('  ')).rejects.toThrow('Student name required');
  });
});
