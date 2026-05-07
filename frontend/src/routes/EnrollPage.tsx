import React, { useState } from "react";
import api from "../api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useListData } from "./hooks";

interface Teacher {
  id: number;
  name: string;
}
interface Student {
  id: number;
  name: string;
}
interface Course {
  id: number;
  title: string;
  teacherId: number;
  capacity: number;
}
interface Enrollment {
  id: number;
  studentId: number;
  courseId: number;
}

const EnrollPage: React.FC = () => {
  const { data: teachers } = useListData<Teacher>("/teachers");
  const {
    data: students,
    message: studentMsg,
    setMessage: setStudentMsg,
  } = useListData<Student>("/students");
  const {
    data: courses,
    message,
    setMessage,
    refresh: refreshCourses,
  } = useListData<Course>("/courses");
  const { data: enrollments, refresh: refreshEnrollments } =
    useListData<Enrollment>("/enrollments");
  const [studentId, setStudentId] = useState<number | "">("");
  const [courseId, setCourseId] = useState<number | "">("");
  const [status, setStatus] = useState<"success" | "error" | "">("");

  const handleEnroll = async () => {
    if (!studentId) {
      setMessage("请选择学生");
      setStatus("error");
      return;
    }
    if (!courseId) {
      setMessage("请选择课程");
      setStatus("error");
      return;
    }
    setMessage("");
    try {
      await api.post("/enroll", { studentId, courseId });
      await Promise.all([refreshCourses(), refreshEnrollments()]);
      setMessage("选课成功");
      setStatus("success");
    } catch (err: any) {
      setMessage(err.response?.data?.error ?? err.message);
      setStatus("error");
    }
  };

  const handleDeleteEnroll = async (id: number) => {
    try {
      await api.delete(`/enrollments/${id}`);
      await refreshEnrollments();
      setMessage("已删除选课");
      setStatus("success");
    } catch (err: any) {
      setMessage(err.response?.data?.error ?? err.message);
      setStatus("error");
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-indigo-50 to-sky-50">
        <CardContent className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            课程选课系统 · 首页
          </p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">学生选课</h1>
          <p className="text-sm text-slate-600">
            选择学生与课程完成选课。导航可进入教师/学生/课程管理。
          </p>
        </CardContent>
      </Card>

      {(message || studentMsg) && (
        <div
          className={`rounded-xl px-4 py-2 text-sm ${
            status === "error"
              ? "border border-red-200 bg-red-50 text-red-800"
              : "border border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}
        >
          {message || studentMsg}
        </div>
      )}

      <Card>
        <CardContent className="p-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEnroll();
            }}
            className="grid gap-3 grid-rows-[1fr_1fr_auto] items-end md:grid-cols-[1fr_1fr_auto] md:grid-rows-1"
          >
            <div className="flex flex-col gap-1 w-full">
              <label
                className="text-sm font-medium text-slate-700"
                htmlFor="enrollStudent"
              >
                选择学生
              </label>
              <Select
                id="enrollStudent"
                value={studentId}
                onChange={(e) => setStudentId(Number(e.target.value))}
                invalid={status === "error" && !studentId}
              >
                <option value="">选择学生</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1 w-full">
              <label
                className="text-sm font-medium text-slate-700"
                htmlFor="enrollCourse"
              >
                选择课程
              </label>
              <Select
                id="enrollCourse"
                value={courseId}
                onChange={(e) => setCourseId(Number(e.target.value))}
                invalid={status === "error" && !courseId}
              >
                <option value="">选择课程</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </Select>
            </div>
            <Button type="submit" className="px-5">
              选课
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>选课记录</CardTitle>
          <p className="text-sm text-slate-500">查看当前选课关系，支持删除。</p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {["选课ID", "学生姓名", "课程名", "操作"].map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrollments.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{e.id}</TableCell>
                  <TableCell>{students.find((s) => s.id === e.studentId)?.name ?? e.studentId}</TableCell>
                  <TableCell>{courses.find((c) => c.id === e.courseId)?.title ?? e.courseId}</TableCell>
                  <TableCell className="space-x-2">
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteEnroll(e.id)}
                    >
                      删除
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnrollPage;
