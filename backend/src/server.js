
import dns from "node:dns";
import morgan from "morgan";
import express from "express";
import mongoose from "mongoose";
import { createServer } from "http";
import cors from "cors";

import aiRouter from "./routes/ai.js";
import tasksRouter from "./routes/tasks.js";
import usersRouter from "./routes/users.js";
import authRouter from "./routes/auth.js";
import workspaceRouter from "./routes/workspaces.js";

import requireAuth from "./middlewares/auth.js";
import aiRateLimiter from "./middlewares/rateLimit.js";

import initializeSocketServer from "./sockets/sockets.js";
import logger from "./config/logger.js";

// DNS configuration
dns.setServers(["1.1.1.1", "1.0.0.1"]);

// Initialize Express
const app = express();
const server = createServer(app);

// Initialize Socket.IO
const io = initializeSocketServer(server);

logger.info("Starting Pulseworks AI SECE backend");

// Middleware
app.use(
    morgan("combined", {
        stream: {
            write: (message) => logger.http(message.trim()),
        },
    })
);

app.set("etag", false);

app.use("/api", (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

app.use(express.json());
app.use(cors());

// Home route
app.get("/", (req, res) => {
    res.json({
        text: "Hello from the backend!",
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        application: "Pulseworks AI SECE",
        status: "healthy",
    });
});

// API routes
app.use("/api/tasks", requireAuth, tasksRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/ai", requireAuth, aiRateLimiter, aiRouter);
app.use("/api/workspaces", requireAuth, workspaceRouter);

// Socket.IO connection
io.on("connection", (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on("disconnect", () => {
        logger.info(`Socket disconnected: ${socket.id}`);
    });
});

// MongoDB configuration
const mongoUri =
    process.env.MONGO_URI ||
    process.env.MONGO_URL ||
    "mongodb://127.0.0.1:27017/PulseworksAi";

const port = process.env.PORT || 3000;

// Connect MongoDB and start server
mongoose
    .connect(mongoUri)
    .then(() => {
        logger.info("MongoDB Connected");

        server.listen(port, () => {
            logger.info(`API running at http://localhost:${port}`);
        });
    })
    .catch((error) => {
        logger.error("Could not start the Application:", error);
        process.exit(1);
    });
