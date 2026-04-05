import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createProxyMiddleware } from "http-proxy-middleware";
import { config } from "./config";

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  })
);
app.use(morgan("dev"));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "api-gateway", version: "1.0.0" });
});

const proxy = (target: string, pathRewrite: Record<string, string>) =>
  createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite,
    onError(err, _req, res) {
      console.error("Proxy error:", err.message);
      (res as express.Response).status(502).json({ message: "Upstream service unavailable" });
    },
  });

app.use("/api/auth", proxy(config.services.auth, { "^/api/auth": "/auth" }));
app.use("/api/users", proxy(config.services.user, { "^/api/users": "/users" }));
app.use("/api/properties", proxy(config.services.property, { "^/api/properties": "/properties" }));
app.use("/api/search", proxy(config.services.search, { "^/api/search": "/search" }));
app.use("/api/inquiries", proxy(config.services.inquiry, { "^/api/inquiries": "/inquiries" }));
app.use("/api/ai", proxy(config.services.ai, { "^/api/ai": "/ai" }));
app.use("/api/notifications", proxy(config.services.notification, { "^/api/notifications": "/notify" }));
app.use("/api/admin", proxy(config.services.admin, { "^/api/admin": "/admin" }));

app.use((_req, res) => {
  res.status(404).json({ message: "Not found" });
});

app.listen(config.port, () => {
  console.log(`API Gateway listening on http://127.0.0.1:${config.port}`);
});
