import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import mongoose from "mongoose";
import { config } from "./config.js";
import { discoverRouter } from "./routes/discover.js";
import { Profile } from "./models/Profile.js";
import { Swipe } from "./models/Swipe.js";
import { Match } from "./models/Match.js";

const app = express();

if (config.isProduction) app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https://i.pravatar.cc"],
        scriptSrc: ["'self'"]
      }
    },
    crossOriginResourcePolicy: { policy: "cross-origin" }
  })
);
app.use(compression());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || config.clientOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Origin is not allowed by CORS."));
    },
    credentials: false
  })
);
app.use(express.json({ limit: "20kb" }));

const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-7",
  legacyHeaders: false
});

app.use("/api", apiRateLimit);
app.use(["/feed", "/swipe", "/matches"], apiRateLimit);

app.get("/api/health", (_req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    ok: ready,
    database: ready ? "connected" : "disconnected"
  });
});

app.use("/api", discoverRouter);
app.use(discoverRouter);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(__dirname, "../../client/dist");

app.use(express.static(clientDist, { maxAge: config.isProduction ? "1h" : 0 }));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  return res.sendFile(path.join(clientDist, "index.html"));
});

app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.message === "Origin is not allowed by CORS.") {
    return res.status(403).json({ error: error.message });
  }
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ error: "Invalid JSON body." });
  }
  return res.status(500).json({ error: "Something went wrong. Please try again." });
});

async function start() {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
  await Promise.all([Profile.init(), Swipe.init(), Match.init()]);
  app.listen(config.port, () => console.log(`API listening on :${config.port}`));
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
}

start().catch((error) => {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
});
