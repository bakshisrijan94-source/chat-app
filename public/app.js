const socket = io();

let username = "";
let room = "";
let typingTimeout;

function joinChat() {
    username = document.getElementById("username").value;
    room = document.getElementById("room").value;

    if (username.trim() === "" || room.trim() === "") {
        alert("Enter name and room");
        return;
    }

    socket.emit("joinRoom", { username, room });

    document.getElementById("login").style.display = "none";
    document.getElementById("chat").style.display = "flex";

    document.getElementById("roomTitle").textContent = `Room: ${room}`;
}

function sendMessage() {
    const input = document.getElementById("messageInput");
    const message = input.value;

    if (message.trim() === "") return;

    socket.emit("sendMessage", {
        user: username,
        text: message,
        room: room
    });

    input.value = "";
}

socket.on("receiveMessage", (data) => {
    const li = document.createElement("li");

    if (data.user === username) {
        li.style.background = "#3b82f6";
        li.style.textAlign = "right";
    }

    li.textContent = `${data.user}: ${data.text}`;
    document.getElementById("messages").appendChild(li);

    document.getElementById("typing").textContent = "";

    const messages = document.getElementById("messages");
    messages.scrollTop = messages.scrollHeight;
});

const inputField = document.getElementById("messageInput");

inputField.addEventListener("input", () => {
    socket.emit("typing", { user: username, room: room });

    clearTimeout(typingTimeout);

    typingTimeout = setTimeout(() => {
        socket.emit("stopTyping");
    }, 1000);
});

socket.on("showTyping", (user) => {
    document.getElementById("typing").textContent = `${user} is typing...`;
});

socket.on("hideTyping", () => {
    document.getElementById("typing").textContent = "";
});

socket.on("userList", (users) => {
    const usersList = document.getElementById("users");
    usersList.innerHTML = "";

    users.forEach((user) => {
        const li = document.createElement("li");
        li.textContent = user.username;
        usersList.appendChild(li);
    });
});