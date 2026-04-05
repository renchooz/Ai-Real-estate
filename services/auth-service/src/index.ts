import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import authRoutes from "./routes/auth";
import { config } from "./config";
import { User } from "./models/User";
import { Request, Response, NextFunction } from "express";

function internalAuth(req: Request, res: Response, next: NextFunction) {
  if (req.headers["x-internal-key"] !== config.internalKey) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  next();
}

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok", service: "auth-service" }));
app.get("/internal/metrics/users", internalAuth, async (_req, res) => {
  const count = await User.countDocuments();
  res.json({ count });
});
app.use("/auth", authRoutes);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
);

async function start() {
  await mongoose.connect(config.mongoUri);
  app.listen(config.port, () => {
    console.log(`auth-service listening on ${config.port}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
