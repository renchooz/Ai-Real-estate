import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import propertiesRoutes from "./routes/properties";
import { config } from "./config";
import { Property } from "./models/Property";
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

app.get("/health", (_req, res) => res.json({ status: "ok", service: "property-service" }));
app.get("/internal/metrics/properties", internalServiceAuth, async (_req, res) => {
  const count = await Property.countDocuments();
  res.json({ count });
});
app.use("/properties", propertiesRoutes);

app.use(
  (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
);

async function start() {
  await mongoose.connect(config.mongoUri);
  app.listen(config.port, () => {
    console.log(`property-service listening on ${config.port}`);
  });
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
