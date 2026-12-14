
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// Allowed frontend origins
const allowedOrigins = [
  "http://localhost:5173",
  "https://notenest-indol.vercel.app"
];

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);

app.use(express.json());

// Socket.IO configuration
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Temporary in-memory notes storage
let notes = [];
let nextId = 1;

// Get all notes
app.get("/notes", (req, res) => {
  res.json(notes);
});

// Get one note
app.get("/notes/:id", (req, res) => {
  const note = notes.find(
    item => item.id === Number(req.params.id)
  );

  if (!note) {
    return res.status(404).json({
      error: "Note not found"
    });
  }

  res.json(note);
});

// Create note
app.post("/notes", (req, res) => {
  const {
    title,
    content = "",
    tags = [],
    color = "#fff2b3",
    pinned = false
  } = req.body;

  if (typeof title !== "string" || !title.trim()) {
    return res.status(400).json({
      error: "A valid title is required"
    });
  }

  const note = {
    id: nextId++,
    title: title.trim(),
    content,
    tags,
    color,
    pinned,
    createdAt: new Date().toISOString()
  };

  notes.push(note);

  io.emit("notes-updated", notes);

  res.status(201).json(note);
});

// Update note
app.put("/notes/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = notes.findIndex(
    item => item.id === id
  );

  if (index === -1) {
    return res.status(404).json({
      error: "Note not found"
    });
  }

  notes[index] = {
    ...notes[index],
    ...req.body,
    id
  };

  io.emit("notes-updated", notes);

  res.json(notes[index]);
});

// Delete note
app.delete("/notes/:id", (req, res) => {
  const id = Number(req.params.id);

  const exists = notes.some(
    item => item.id === id
  );

  if (!exists) {
    return res.status(404).json({
      error: "Note not found"
    });
  }

  notes = notes.filter(
    item => item.id !== id
  );

  io.emit("notes-updated", notes);

  res.json({
    message: "Note deleted successfully"
  });
});

// Home route
app.get("/", (req, res) => {
  res.send("NoteNest API is running!");
});

// Socket.IO connections
io.on("connection", socket => {
  console.log("Client connected:", socket.id);

  socket.emit("notes-updated", notes);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

// Render-compatible port
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`NoteNest API running on port ${PORT}`);
});
