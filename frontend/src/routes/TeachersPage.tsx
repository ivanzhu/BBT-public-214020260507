import React, { useState } from "react";
import api from "../api";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { Modal } from "../components/ui/modal";
import { useListData } from "./hooks";

interface Teacher { id: number; name: string; }

const TeachersPage: React.FC = () => {
  const { data: teachers, message, setMessage, refresh } = useListData<Teacher>('/teachers');
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState<Teacher | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [status, setStatus] = useState<'success' | 'error' | ''>('');

  const handleCreate = async () => {
    if (!value.trim()) {
      setMessage('请输入教师姓名');
      setStatus('error');
      return;
    }
    setMessage('');
    try {
      if (editing) {
        await api.put(`/teachers/${editing.id}`, { name: value.trim() });
        setMessage('已更新');
        setStatus('success');
      } else {
        await api.post('/teachers', { name: value.trim() });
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

  const handleEdit = (teacher: Teacher) => {
    setEditing(teacher);
    setValue(teacher.name);
    setModalOpen(true);
    setStatus('');
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/teachers/${id}`);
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
            教师管理
          </p>
          <CardTitle>新增教师</CardTitle>
          <p className="text-sm text-slate-500">
            支持创建与编辑，确保姓名填写清晰。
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
              <label className="text-sm font-medium text-slate-700" htmlFor="teacherName">
                教师姓名
              </label>
              <Input
                id="teacherName"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="教师姓名"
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
          <CardTitle>教师列表</CardTitle>
          <p className="text-sm text-slate-500">
            查看已有教师，并可通过弹窗修改或直接删除。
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
              {teachers.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.id}</TableCell>
                  <TableCell>{t.name}</TableCell>
                  <TableCell className="space-x-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEdit(t)}
                    >
                      修改
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(t.id)}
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
        title="修改教师"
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
            <label className="text-sm font-medium text-slate-700" htmlFor="teacherNameModal">
              教师姓名
            </label>
            <Input
              id="teacherNameModal"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="教师姓名"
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

export default TeachersPage;
