import express from 'express';
import { AcademicService } from './service.js';

// 构建业务路由，统一连接 Service 层
export const buildRouter = (service: AcademicService) => {
  const router = express.Router();

  // 健康检查，确认服务可用
  router.get('/health', (_req, res) => res.json({ ok: true }));

  // 教师 CRUD
  router.get('/teachers', async (_req, res, next) => {
    try {
      res.json(await service.listTeachers());
    } catch (err) {
      next(err);
    }
  });

  router.post('/teachers', async (req, res, next) => {
    try {
      const teacher = await service.createTeacher(req.body.name);
      res.status(201).json(teacher);
    } catch (err) {
      next(err);
    }
  });
  router.put('/teachers/:id', async (req, res, next) => {
    try {
      const teacher = await service.updateTeacher(Number(req.params.id), req.body.name);
      res.json(teacher);
    } catch (err) {
      next(err);
    }
  });
  router.delete('/teachers/:id', async (req, res, next) => {
    try {
      await service.deleteTeacher(Number(req.params.id));
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  // 学生 CRUD
  router.get('/students', async (_req, res, next) => {
    try {
      res.json(await service.listStudents());
    } catch (err) {
      next(err);
    }
  });

  router.post('/students', async (req, res, next) => {
    try {
      const student = await service.createStudent(req.body.name);
      res.status(201).json(student);
    } catch (err) {
      next(err);
    }
  });
  router.put('/students/:id', async (req, res, next) => {
    try {
      const student = await service.updateStudent(Number(req.params.id), req.body.name);
      res.json(student);
    } catch (err) {
      next(err);
    }
  });
  router.delete('/students/:id', async (req, res, next) => {
    try {
      await service.deleteStudent(Number(req.params.id));
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  // 课程 CRUD
  router.get('/courses', async (_req, res, next) => {
    try {
      res.json(await service.listCourses());
    } catch (err) {
      next(err);
    }
  });

  router.post('/courses', async (req, res, next) => {
    try {
      const course = await service.createCourse({
        title: req.body.title,
        teacherId: Number(req.body.teacherId),
        capacity: Number(req.body.capacity),
      });
      res.status(201).json(course);
    } catch (err) {
      next(err);
    }
  });
  router.put('/courses/:id', async (req, res, next) => {
    try {
      const course = await service.updateCourse(Number(req.params.id), {
        title: req.body.title,
        teacherId: req.body.teacherId !== undefined ? Number(req.body.teacherId) : undefined,
        capacity: req.body.capacity !== undefined ? Number(req.body.capacity) : undefined,
      });
      res.json(course);
    } catch (err) {
      next(err);
    }
  });
  router.delete('/courses/:id', async (req, res, next) => {
    try {
      await service.deleteCourse(Number(req.params.id));
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  // 选课：创建/查询/删除
  router.post('/enroll', async (req, res, next) => {
    try {
      const enrollment = await service.enroll(Number(req.body.studentId), Number(req.body.courseId));
      res.status(201).json(enrollment);
    } catch (err) {
      next(err);
    }
  });

  router.get('/enrollments', async (_req, res, next) => {
    try {
      res.json(await service.listEnrollments());
    } catch (err) {
      next(err);
    }
  });

  router.delete('/enrollments/:id', async (req, res, next) => {
    try {
      await service.deleteEnrollment(Number(req.params.id));
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });

  // 统一错误处理：捕获业务错误并返回 400
  router.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const message = err instanceof Error ? err.message : 'Unknown error';
    res.status(400).json({ error: message });
  });

  return router;
};
