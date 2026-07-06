import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

async function startServer(): Promise<void> {
  await connectDatabase();

  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;

  app.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  const message =
    error instanceof Error ? error.message : "Unknown error";
  console.error("Failed to start server:", message);
  process.exit(1);
});
