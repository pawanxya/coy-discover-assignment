import "dotenv/config";

const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const config = {
  port: Number(process.env.PORT || 4000),
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/coy-discover",
  clientOrigins,
  isProduction: process.env.NODE_ENV === "production"
};

// Assignment constraint: assume a single authenticated user.
export const CURRENT_USER_ID = "demo-user";
