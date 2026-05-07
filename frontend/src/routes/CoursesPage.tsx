import React, { useState } from "react";
import api from "../api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select } from "../components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Modal } from "../components/ui/modal";
import { useListData } from "./hooks";

  interface Teacher { id: number; name: string; }
  interface Course { id: number; title: string; teacherId: number; capacity: number; }

const CoursesPage: React.FC = () => {
  const { data: teachers } = useListData<Teacher>('/teachers');
  const { data: courses, message, setMessage, refresh } = useListData<Course>('/courses');
  const [title, setTitle] = useState('');
  const [teacherId, setTeacherId] = useState<number | ''>('');
  const [capacity, setCapacity] = useState<number>(30);
  const [editing, setEditing] = useState<Course | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [status, setStatus] = useState<'success' | 'error' | ''>('');

  const handleCreate = async () => {
    if (!title.trim()) {
      setMessage('请输入课程名');
      setStatus('error');
      return;
    }
    if (!teacherId) {
      setMessage('请选择教师');
      setStatus('error');
      return;
    }
    if (capacity <= 0) {
      setMessage('容量需大于0');
      setStatus('error');
      return;
    }
    setMessage('');
    try {
      if (editing) {
        await api.put(`/courses/${editing.id}`, { title: title.trim(), teacherId, capacity });
        setMessage('已更新');
        setStatus('success');
      } else {
        await api.post('/courses', { title: title.trim(), teacherId, capacity });
        setMessage('已创建');
        setStatus('success');
      }
      setTitle('');
      setCapacity(30);
      setEditing(null);
      setModalOpen(false);
      await refresh();
    } catch (err: any) {
      setMessage(err.response?.data?.error ?? err.message);
      setStatus('error');
    }
  };

  const handleEdit = (c: Course) => {
    setEditing(c);
    setTitle(c.title);
    setTeacherId(c.teacherId);
    setCapacity(c.capacity);
    setModalOpen(true);
    setStatus('');
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/courses/${id}`);
      await refresh();
      setMessage('已删除');
      setStatus('success');
    } catch (err: any) {
      setMessage(err.response?.data?.error ?? err.message);
      setStatus('error');
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
            课程管理
          </p>
          <CardTitle>新增课程</CardTitle>
          <p className="text-sm text-slate-500">
            选择教师并设置容量，可创建或编辑课程。
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <div
              className={`rounded-xl px-4 py-2 text-sm ${
                status === "error"
                  ? "border border-red-200 bg-red-50 text-red-800"
                  : "border border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {message}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCreate();
            }}
            className="grid gap-3 grid-rows-[1fr_1fr_1fr_auto] items-end md:grid-cols-[1fr_1fr_1fr_auto] md:grid-rows-1"
          >
            <div className="flex flex-col gap-1">
              <label
                className="text-sm font-medium text-slate-700"
                htmlFor="courseTitle"
              >
                课程名
              </label>
              <Input
                id="courseTitle"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="课程名"
                invalid={status === "error" && !title.trim()}
              />
            </div>
              <div className="flex flex-col gap-1">
                <label
                  className="text-sm font-medium text-slate-700"
                  htmlFor="courseTeacher"
                >
                  授课教师
                </label>
                <Select
                  id="courseTeacher"
                  value={teacherId}
                  onChange={(e) => setTeacherId(Number(e.target.value))}
                  invalid={status === "error" && !teacherId}
                >
                  <option value="">选择教师</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              </div>
            <div className="flex flex-col gap-1">
              <label
                className="text-sm font-medium text-slate-700"
                htmlFor="courseCapacity"
              >
                容量
              </label>
              <input
                id="courseCapacity"
                type="number"
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                placeholder="容量"
                className={`h-10 rounded-lg border bg-white px-3 text-sm shadow-sm focus:outline-none ${
                  status === "error" && capacity <= 0
                    ? "border-red-300 focus:border-red-400"
                    : "border-slate-200 focus:border-indigo-400"
                }`}
              />
            </div>
            <Button type="submit" className="px-5 hover:cursor-pointer">
              创建
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>课程列表</CardTitle>
          <p className="text-sm text-slate-500">
            查看课程及容量，可通过弹窗修改或直接删除。
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {["ID", "课程名", "教师姓名", "容量", "操作"].map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>{c.id}</TableCell>
                  <TableCell>{c.title}</TableCell>
                  <TableCell>{teachers.find((t) => t.id === c.teacherId)?.name ?? c.teacherId}</TableCell>
                  <TableCell>{c.capacity}</TableCell>
                  <TableCell className="space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(c)}
                    >
                      修改
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(c.id)}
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

      <Modal
        open={modalOpen}
        title="修改课程"
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCreate();
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1">
            <label
              className="text-sm font-medium text-slate-700"
              htmlFor="courseTitleModal"
            >
              课程名
            </label>
            <Input
              id="courseTitleModal"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="课程名"
              invalid={status === "error" && !title.trim()}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label
              className="text-sm font-medium text-slate-700"
              htmlFor="courseTeacherModal"
            >
              授课教师
            </label>
            <Select
              id="courseTeacherModal"
              value={teacherId}
              onChange={(e) => setTeacherId(Number(e.target.value))}
              invalid={status === "error" && !teacherId}
            >
              <option value="">选择教师</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              className="text-sm font-medium text-slate-700"
              htmlFor="courseCapacityModal"
            >
              容量
            </label>
            <input
              id="courseCapacityModal"
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              placeholder="容量"
              className={`h-10 rounded-lg border bg-white px-3 text-sm shadow-sm focus:outline-none ${
                status === "error" && capacity <= 0
                  ? "border-red-300 focus:border-red-400"
                  : "border-slate-200 focus:border-indigo-400"
              }`}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setModalOpen(false);
                setEditing(null);
                setTitle("");
                setTeacherId("");
                setCapacity(30);
              }}
            >
              取消
            </Button>
            <Button type="submit">保存</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CoursesPage;
