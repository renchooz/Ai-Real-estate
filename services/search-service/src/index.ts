import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import searchRoutes from "./routes/search";
import { config } from "./config";
import { SearchableProperty } from "./models/SearchableProperty";
import { Request, Response, NextFunction } from "express";

function internalServiceAuth(req: Request, res: Response, next: NextFunction) {
  if (req.headers["x-internal-key"] !== config.internalServiceKey) {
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

app.get("/health", (_req, res) => res.json({ status: "ok", service: "search-service" }));
app.get("/internal/metrics/indexed", internalServiceAuth, async (_req, res) => {
  const count = await SearchableProperty.countDocuments();
  res.json({ count });
});
app.use("/", searchRoutes);

app.use(
  (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
);

async function start() {
  await mongoose.connect(config.mongoUri);
  app.listen(config.port, () => {
    console.log(`search-service listening on ${config.port}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
