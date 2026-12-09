import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import WorkspaceUserMapping from "../models/WorkspaceUserMapping.js";
let socketServer;
export const emitWorkspaceEvent = (workspaceId, event, payload) => {
  if (!workspaceId || !socketServer) return;
  socketServer.to(`workspace:${workspaceId}`).emit(event, payload);
};
const initializeSocketServer = (httpServer) => {
  const io = new Server(httpServer, { cors: { origin: true } });
  socketServer = io;

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token || !process.env.JWT_SECRET) {
      return next(new Error("Authentication required."));
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (typeof payload === "string" || !payload.sub) {
        return next(new Error("Invalid authentication token."));
      }
      socket.data.userId = payload.sub;
      return next();
    } catch {
      return next(new Error("Invalid or expired authentication token."));
    }
  });

  io.on("connection", (socket) => {
    socket.on("workspace:join", async ({ workspaceId } = {}, acknowledge = () => {}) => {
      if (typeof workspaceId !== "string" || !/^[a-f\d]{24}$/i.test(workspaceId)) {
        return acknowledge({ error: "Workspace ID is invalid." });
      }

      try {
        const membership = await WorkspaceUserMapping.exists({
          userId: socket.data.userId,
          workspaceId,
        });
        if (!membership) {
          return acknowledge({ error: "You are not a member of this workspace." });
        }

        await socket.join(`workspace:${workspaceId}`);
        return acknowledge({ ok: true });
      } catch (error) {
        console.error("Workspace socket join failed:", error);
        return acknowledge({ error: "Unable to join workspace updates." });
      }
    });

    socket.on("workspace:leave", ({ workspaceId } = {}) => {
      if (typeof workspaceId === "string") {
        socket.leave(`workspace:${workspaceId}`);
      }
    });
  });

  return io;
};

export default initializeSocketServer;
