import { response } from "express";
import http from "http";
import { Server } from "socket.io"
const server = http.createServer();
const io = new Server(server);
io.on("connection", (socket) => {
    console.log("a user connected with id", +socket.id);
    socket.on("send_message", (data) => {
        console.log("recieved message ", data);
        socket.broadcast.emit("recieve_message", {
            response: "message recieved successfully", data
        })
    })
    socket.on("disconnect", () => {
        console.log("a user disconnected", socket.id)

    })
})