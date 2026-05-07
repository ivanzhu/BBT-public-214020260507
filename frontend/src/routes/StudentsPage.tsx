import React, { useState } from "react";
import api from "../api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Modal } from "../components/ui/modal";
import { useListData } from "./hooks";

interface Student { id: number; name: string; }

const StudentsPage: React.FC = () => {
  const { data: students, message, setMessage, refresh } = useListData<Student>('/students');
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState<Student | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [status, setStatus] = useState<'success' | 'error' | ''>('');

  const handleCreate = async () => {
    if (!value.trim()) {
      setMessage('请输入学生姓名');
      setStatus('error');
      return;
    }
    setMessage('');
    try {
      if (editing) {
        await api.put(`/students/${editing.id}`, { name: value.trim() });
        setMessage('已更新');
        setStatus('success');
      } else {
        await api.post('/students', { name: value.trim() });
        setMessage('已创建');
        setStatus('success');
      }
      setValue('');
      setEditing(null);
      setModalOpen(false);
      await refresh();
    } catch (err: any) {
      setMessage(err.response?.data?.error ?? err.message);
      setStatus('error');
    }
  };

  const handleEdit = (s: Student) => {
    setEditing(s);
    setValue(s.name);
    setModalOpen(true);
    setStatus('');
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/students/${id}`);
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
            学生管理
          </p>
          <CardTitle>新增学生</CardTitle>
          <p className="text-sm text-slate-500">
            支持创建与编辑，输入学生姓名即可。
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <div
              className={`rounded-xl px-4 py-2 text-sm ${
                status === 'error'
                  ? 'border border-red-200 bg-red-50 text-red-800'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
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
            className="grid gap-3 md:grid-cols-[2fr_auto] md:items-end"
          >
            <div className="flex flex-col gap-1 w-full">
              <label className="text-sm font-medium text-slate-700" htmlFor="studentName">
                学生姓名
              </label>
              <Input
                id="studentName"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="学生姓名"
                invalid={status === 'error' && !value.trim()}
              />
            </div>
            <Button type="submit" className="px-5 h-10 md:h-10">
              提交
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>学生列表</CardTitle>
          <p className="text-sm text-slate-500">
            管理现有学生，可通过弹窗修改或直接删除。
          </p>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                {["ID", "姓名", "操作"].map((h) => (
                  <TableHead key={h}>{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.id}</TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell className="space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(s)}
                    >
                      修改
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(s.id)}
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
        title="修改学生"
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
            <label className="text-sm font-medium text-slate-700" htmlFor="studentNameModal">
              学生姓名
            </label>
            <Input
              id="studentNameModal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="学生姓名"
              invalid={status === 'error' && !value.trim()}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setModalOpen(false);
                setEditing(null);
                setValue("");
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

export default StudentsPage;
