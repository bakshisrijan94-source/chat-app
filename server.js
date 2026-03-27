const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// ✅ CORS FIX for deployment
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(express.static("public"));

let users = [];

io.on("connection", (socket) => {
    console.log("User connected");

    socket.on("joinRoom", ({ username, room }) => {
        socket.join(room);
        socket.username = username;
        socket.room = room;

        users.push({ id: socket.id, username, room });

        io.to(room).emit("userList", getRoomUsers(room));
    });

    socket.on("sendMessage", (data) => {
        io.to(data.room).emit("receiveMessage", data);
    });

    socket.on("typing", (data) => {
        socket.to(data.room).emit("showTyping", data.user);
    });

    socket.on("stopTyping", () => {
        socket.to(socket.room).emit("hideTyping");
    });

    socket.on("disconnect", () => {
        users = users.filter(user => user.id !== socket.id);

        if (socket.room) {
            io.to(socket.room).emit("userList", getRoomUsers(socket.room));
        }
    });
});

function getRoomUsers(room) {
    return users.filter(user => user.room === room);
}

// ✅ PORT FIX for Render
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});