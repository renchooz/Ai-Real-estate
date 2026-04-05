import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import aiRoutes from "./routes/ai";
import { config } from "./config";

const app = express();
app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ status: "ok", service: "ai-service" }));
app.use("/ai", aiRoutes);

app.use(
  (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
);

app.listen(config.port, () => {
  console.log(`ai-service listening on ${config.port}`);
});
