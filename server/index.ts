import express, { type Request, Response, NextFunction } from "express";
import compression from "compression";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import {
  initializeApp,
  cert,
  getApps,
  applicationDefault,
} from "firebase-admin/app";
import os from "os";
// import { initializeWebSocket } from "./websocket";

/* ================================
   FIREBASE ADMIN (DEV + PROD)
================================ */

try {
  if (getApps().length === 0) {
    if (
      process.env.FIREBASE_PRIVATE_KEY &&
      process.env.FIREBASE_CLIENT_EMAIL
    ) {
      console.log("🔥 Firebase: using service account");

      initializeApp({
        credential: cert({
          projectId: "roda-bem-turismo",
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        }),
        projectId: "roda-bem-turismo",
      });
    } else {
      console.log("⚠️ Firebase: using applicationDefault");

      initializeApp({
        credential: applicationDefault(),
        projectId: "roda-bem-turismo",
      });
    }
  }

  log("✅ Firebase Admin initialized");
} catch (err) {
  console.error("🔥 Firebase initialization failed:", err);

  if (process.env.NODE_ENV === "production") {
    process.exit(1);
  }
}

/* ================================
   EXPRESS APP
================================ */

const app = express();

app.use(
  compression({
    level: 6,
    threshold: 1024,
  })
);

app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: false, limit: "15mb" }));

/* ================================
   SECURITY / HEADERS
================================ */

app.use((req, res, next) => {
  res.setHeader("X-Frame-Options", "ALLOWALL");
  res.setHeader("Content-Security-Policy", "frame-ancestors *");

  if (
    req.path.endsWith(".js") ||
    req.path.endsWith(".css") ||
    req.path.endsWith(".html") ||
    req.path.startsWith("/assets")
  ) {
    res.setHeader("Cache-Control", "no-store");
  }

  next();
});

/* ================================
   REQUEST LOGGING
================================ */

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    if (path.startsWith("/api")) {
      const duration = Date.now() - start;
      log(`${req.method} ${path} ${res.statusCode} - ${duration}ms`);
    }
  });

  next();
});

/* ================================
   BOOTSTRAP SERVER
================================ */

(async () => {
  try {
    console.log("🚀 Registering routes...");
    const server = await registerRoutes(app);

    /* ================================
       ERROR HANDLER
    ================================ */

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      console.error("❌ API ERROR:", err);
      res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
      });
    });

    /* ================================
       VITE / STATIC
    ================================ */

    if (app.get("env") === "development") {
      console.log("⚡ Starting Vite (dev mode)...");
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    /* ================================
       START SERVER (LAN ENABLED)
    ================================ */

    const port = Number(process.env.PORT) || 5000;
    const host = "0.0.0.0";

    server.listen(port, host, () => {
      console.log("✅ SERVER RUNNING");
      console.log(`➡ Local:   http://localhost:${port}`);

      // Show LAN IPs
      const nets = os.networkInterfaces();
      for (const name of Object.keys(nets)) {
        for (const net of nets[name] || []) {
          if (net.family === "IPv4" && !net.internal) {
            console.log(`➡ Network: http://${net.address}:${port}`);
          }
        }
      }
    });
  } catch (err) {
    console.error("🔥 Server failed to start:", err);
    process.exit(1);
  }
})();
