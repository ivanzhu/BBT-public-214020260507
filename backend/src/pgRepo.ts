import { Pool } from 'pg';
import { AcademicRepository } from './repo.js';
import { Course, CreateCourseInput, Enrollment, ID, Student, Teacher } from './models.js';

// 将 PG 行映射为强类型 Course
const mapCourse = (row: any): Course => ({
  id: Number(row.id),
  title: row.title,
  teacherId: Number(row.teacher_id),
  capacity: Number(row.capacity),
});

// 映射 Teacher/Student
const mapTeacher = (row: any): Teacher => ({ id: Number(row.id), name: row.name });
const mapStudent = (row: any): Student => ({ id: Number(row.id), name: row.name });

// 安全引用标识符
const ident = (value: string) => `"${value.replace(/"/g, '""')}"`;

// 重试等待
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// 使用高权限连接，确保目标角色与数据库存在
const bootstrapRoleAndDb = async (targetUrl: string, bootstrapUrl: string) => {
  const target = new URL(targetUrl);
  const user = target.username;
  const password = target.password;
  const dbName = target.pathname.replace('/', '') || 'postgres';

  const bootstrapPool = new Pool({ connectionString: bootstrapUrl });
  try {
    await bootstrapPool.query(
      `DO $$
      BEGIN
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = $1) THEN
          EXECUTE format('CREATE ROLE ${ident(user)} WITH LOGIN PASSWORD %L', $2);
        END IF;
      END $$;`,
      [user, password]
    );
    await bootstrapPool.query(
      `DO $$
      BEGIN
        IF NOT EXISTS (SELECT FROM pg_database WHERE datname = $1) THEN
          EXECUTE format('CREATE DATABASE %I OWNER %I', $1, $2);
        END IF;
      END $$;`,
      [dbName, user]
    );
  } finally {
    await bootstrapPool.end();
  }
};

export const createPool = async () => {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required for Postgres connection (e.g. postgres://app:app@db:5432/courses)');
  }
  const retries = Number(process.env.DB_CONNECT_RETRIES ?? '10');
  const retryDelayMs = Number(process.env.DB_CONNECT_RETRY_DELAY_MS ?? '1000');
  const retryableCodes = new Set(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', '57P03']);
  // 尝试建立连接池，对临时错误（容器未就绪等）进行有限次数重试
  const connectWithRetry = async () => {
    let lastErr: any;
    for (let attempt = 0; attempt <= retries; attempt++) {
      const pool = new Pool({ connectionString });
      try {
        await pool.query('SELECT 1');
        return pool;
      } catch (err: any) {
        await pool.end().catch(() => {});
        lastErr = err;
        if (err?.code === '28000') throw err;
        if (!retryableCodes.has(err?.code) || attempt === retries) throw err;
        const wait = retryDelayMs * Math.max(1, attempt + 1);
        console.warn(`DB connect failed (${err.code ?? err.message}), retrying in ${wait}ms... (${attempt + 1}/${retries})`);
        await sleep(wait);
      }
    }
    throw lastErr;
  };
  try {
    return await connectWithRetry();
  } catch (err: any) {
    const target = new URL(connectionString);
    const host = target.hostname;
    const port = target.port || '5432';
    const candidates = [
      process.env.DATABASE_BOOTSTRAP_URL,
      `postgres://postgres:postgres@${host}:${port}/postgres`,
      `postgres://postgres@${host}:${port}/postgres`,
    ].filter(Boolean) as string[];

    if (err?.code === '28000' && candidates.length) {
      for (const bootstrapUrl of candidates) {
        try {
          console.warn(`Primary connection failed (${err.code}), attempting bootstrap via ${bootstrapUrl}`);
          await bootstrapRoleAndDb(connectionString, bootstrapUrl);
          return await connectWithRetry();
        } catch (innerErr) {
          console.warn(`Bootstrap attempt via ${bootstrapUrl} failed: ${innerErr}`);
        }
      }
    }
    throw err;
  }
};

export const ensureTables = async (pool: Pool) => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS teachers (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS courses (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
      capacity INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS enrollments (
      id SERIAL PRIMARY KEY,
      student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
      course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      UNIQUE(student_id, course_id)
    );
  `);
};

export class PostgresAcademicRepository implements AcademicRepository {
  constructor(public readonly pool: Pool) {}

  async createTeacher(name: string): Promise<Teacher> {
    const { rows } = await this.pool.query('INSERT INTO teachers(name) VALUES ($1) RETURNING id, name', [name]);
    return mapTeacher(rows[0]);
  }

  async listTeachers(): Promise<Teacher[]> {
    const { rows } = await this.pool.query('SELECT id, name FROM teachers ORDER BY id');
    return rows.map(mapTeacher);
  }

  async updateTeacher(id: ID, name: string): Promise<Teacher> {
    const { rows } = await this.pool.query('UPDATE teachers SET name=$1 WHERE id=$2 RETURNING id, name', [name, id]);
    if (!rows.length) throw new Error('Teacher not found');
    return mapTeacher(rows[0]);
  }

  async deleteTeacher(id: ID): Promise<void> {
    await this.pool.query('DELETE FROM teachers WHERE id=$1', [id]);
  }

  async createStudent(name: string): Promise<Student> {
    const { rows } = await this.pool.query('INSERT INTO students(name) VALUES ($1) RETURNING id, name', [name]);
    return mapStudent(rows[0]);
  }

  async listStudents(): Promise<Student[]> {
    const { rows } = await this.pool.query('SELECT id, name FROM students ORDER BY id');
    return rows.map(mapStudent);
  }

  async updateStudent(id: ID, name: string): Promise<Student> {
    const { rows } = await this.pool.query('UPDATE students SET name=$1 WHERE id=$2 RETURNING id, name', [name, id]);
    if (!rows.length) throw new Error('Student not found');
    return mapStudent(rows[0]);
  }

  async deleteStudent(id: ID): Promise<void> {
    await this.pool.query('DELETE FROM students WHERE id=$1', [id]);
  }

  async createCourse(input: CreateCourseInput): Promise<Course> {
    const { rows } = await this.pool.query(
      'INSERT INTO courses(title, teacher_id, capacity) VALUES ($1, $2, $3) RETURNING id, title, teacher_id, capacity',
      [input.title, input.teacherId, input.capacity]
    );
    return mapCourse(rows[0]);
  }

  async listCourses(): Promise<Course[]> {
    const { rows } = await this.pool.query('SELECT id, title, teacher_id, capacity FROM courses ORDER BY id');
    return rows.map(mapCourse);
  }

  async updateCourse(id: ID, input: Partial<CreateCourseInput>): Promise<Course> {
    const fields: string[] = [];
    const values: any[] = [];
    if (input.title !== undefined) {
      fields.push(`title=$${fields.length + 1}`);
      values.push(input.title);
    }
    if (input.teacherId !== undefined) {
      fields.push(`teacher_id=$${fields.length + 1}`);
      values.push(input.teacherId);
    }
    if (input.capacity !== undefined) {
      fields.push(`capacity=$${fields.length + 1}`);
      values.push(input.capacity);
    }
    if (!fields.length) throw new Error('No fields to update');
    values.push(id);
    const { rows } = await this.pool.query(
      `UPDATE courses SET ${fields.join(', ')} WHERE id=$${fields.length + 1} RETURNING id, title, teacher_id, capacity`,
      values
    );
    if (!rows.length) throw new Error('Course not found');
    return mapCourse(rows[0]);
  }

  async deleteCourse(id: ID): Promise<void> {
    await this.pool.query('DELETE FROM courses WHERE id=$1', [id]);
  }

  async countEnrollments(courseId: ID): Promise<number> {
    const { rows } = await this.pool.query('SELECT COUNT(*)::int AS count FROM enrollments WHERE course_id = $1', [courseId]);
    return Number(rows[0]?.count ?? 0);
  }

  async enroll(studentId: ID, courseId: ID): Promise<Enrollment> {
    const { rows: courseRows } = await this.pool.query('SELECT capacity FROM courses WHERE id = $1', [courseId]);
    if (!courseRows.length) {
      throw new Error('Course not found');
    }
    const capacity = Number(courseRows[0].capacity);
    const { rows: countRows } = await this.pool.query('SELECT COUNT(*)::int AS count FROM enrollments WHERE course_id = $1', [courseId]);
    if (Number(countRows[0].count) >= capacity) {
      throw new Error('Course is full');
    }
    const { rows: existsRows } = await this.pool.query(
      'SELECT 1 FROM enrollments WHERE course_id = $1 AND student_id = $2 LIMIT 1',
      [courseId, studentId]
    );
    if (existsRows.length) {
      throw new Error('Already enrolled');
    }
    const { rows } = await this.pool.query(
      'INSERT INTO enrollments(student_id, course_id) VALUES ($1, $2) RETURNING id, student_id, course_id',
      [studentId, courseId]
    );
    return { id: Number(rows[0].id), studentId: Number(rows[0].student_id), courseId: Number(rows[0].course_id) };
  }

  async listEnrollments(): Promise<Enrollment[]> {
    const { rows } = await this.pool.query('SELECT id, student_id, course_id FROM enrollments ORDER BY id');
    return rows.map((r) => ({ id: Number(r.id), studentId: Number(r.student_id), courseId: Number(r.course_id) }));
  }

  async deleteEnrollment(id: ID): Promise<void> {
    await this.pool.query('DELETE FROM enrollments WHERE id=$1', [id]);
  }
}
