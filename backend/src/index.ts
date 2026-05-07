import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import { AcademicService } from "./service.js";
import { buildRouter } from "./routes.js";
import {
  createPool,
  ensureTables,
  PostgresAcademicRepository,
} from "./pgRepo.js";

console.log(process.env.DATABASE_URL);
const port = Number(process.env.PORT || 4000);

// 启动 HTTP 服务，先建立数据库连接并建表
const start = async () => {
  try {
    // 建立连接池（包含重试/引导建库）并在服务前确保表存在
    const pool = await createPool();
    const repo = new PostgresAcademicRepository(pool);
    const service = new AcademicService(repo);
    const app = express();
    app.use(cors());
    app.use(express.json());
    app.use("/api", buildRouter(service));

    await ensureTables(pool);

    app
      .listen(port, () => {
        console.log(`API server listening on port ${port}`);
      })
      .on("error", (err) => {
        console.error("Failed to start server", err);
        process.exit(1);
      });
  } catch (err) {
    console.error("Startup failed", err);
    process.exit(1);
  }
};

// 顶层调用启动，捕获未处理异常
void start();
