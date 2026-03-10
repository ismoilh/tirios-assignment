const express = require("express");

const router = express.Router();

// In-memory storage for notes
let notes = [];
let nextId = 1;

// Create a new note
router.post("/", (req, res) => {
  const { title, content } = req.body;

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  const now = new Date();
  const note = {
    id: nextId++,
    title,
    content: content || "",
    createdAt: now,
    updatedAt: now,
  };

  notes.push(note);

  res.status(201).json(note);
});

// Get all notes
router.get("/", (req, res) => {
  res.json(notes);
});

// Get a specific note by ID
router.get("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);

  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({ message: "Note not found" });
  }

  res.json(note);
});

// Update a note
router.put("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { title, content } = req.body;

  const noteIndex = notes.findIndex((n) => n.id === id);

  if (noteIndex === -1) {
    return res.status(404).json({ message: "Note not found" });
  }

  const existing = notes[noteIndex];

  const updated = {
    ...existing,
    title: title !== undefined ? title : existing.title,
    content: content !== undefined ? content : existing.content,
    updatedAt: new Date(),
  };

  notes[noteIndex] = updated;

  res.json(updated);
});

// Delete a note
router.delete("/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);

  const noteIndex = notes.findIndex((n) => n.id === id);

  if (noteIndex === -1) {
    return res.status(404).json({ message: "Note not found" });
  }

  const [deleted] = notes.splice(noteIndex, 1);

  res.json({ message: "Note deleted", note: deleted });
});

module.exports = router;

