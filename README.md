# 课程选课系统

一个基于 TypeScript 的前后端分离课程选课系统，覆盖教师、学生、课程和选课四类核心数据。项目目标是满足课程作业要求，同时保持实现尽量简洁。

## 功能范围

- 教师管理：新增、编辑、删除、列表查询
- 学生管理：新增、编辑、删除、列表查询
- 课程管理：课程绑定教师并设置容量
- 选课管理：学生选课、查看选课记录、删除选课记录
- 业务规则：禁止重复选课，课程达到容量后禁止继续选课

## 技术栈与课程要求对应

- TypeScript：前端与后端全部使用 TypeScript
- 模块化开发：前端按页面与组件拆分，后端按 `routes/service/repo` 分层
- 异步编程：前后端数据请求与数据库访问均使用 `async/await`
- 第三方库：React、Vite、Axios、Express、pg、Jest
- 前后端分离：前端独立构建，后端提供 REST API
- 单元测试：后端提供 Jest 测试，覆盖关键业务规则

## 目录结构

```text
repo/
├── frontend/              # React + Vite 前端
├── backend/               # Express + PostgreSQL 后端
├── docker-entrypoint.sh   # 单容器启动脚本
└── README.md
```

## API 概览

后端统一前缀为 `/api`，主要接口如下：

- `GET/POST/PUT/DELETE /api/teachers`
- `GET/POST/PUT/DELETE /api/students`
- `GET/POST/PUT/DELETE /api/courses`
- `POST /api/enroll`
- `GET /api/enrollments`
- `DELETE /api/enrollments/:id`
- `GET /api/health`

## 本地运行

推荐使用外层 Dockerfile 运行完整环境；如果要本地开发，需要先自行启动 PostgreSQL，并配置后端 `DATABASE_URL`。

```bash
cd repo/backend
pnpm install
pnpm run dev
```

```bash
cd repo/frontend
pnpm install
pnpm run dev
```

本地开发默认端口：

- 前端：`http://localhost:5173`
- 后端：`http://localhost:4000/api`

## 外层 Docker 运行

项目根目录额外提供了一个单容器全栈 `Dockerfile`，会在同一容器内启动：

- PostgreSQL
- 后端 API
- 前端静态站点

构建镜像：

```bash
docker build -t course-system-all-in-one .
```

运行容器：

```bash
docker run --rm -p 3000:3000 -p 4000:4000 course-system-all-in-one
```

运行后访问：

- Web UI：`http://localhost:3000`
- API：`http://localhost:4000/api`
- 健康检查：`http://localhost:4000/api/health`

## 验证说明

本次交付只验证新增外层 Docker 方案：

- 顶层 `docker build` 能成功完成
- 容器启动后前端页面可访问
- `http://localhost:4000/api/health` 返回健康结果

不额外验证 repo 原生开发流程是否可正常 build 或运行。
