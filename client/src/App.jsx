
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/notes`;

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  async function loadNotes() {
    try {
      const res = await axios.get(API);
      setNotes(res.data);
    } catch (err) {
      console.error("Failed to load notes:", err);
    }
  }

  useEffect(() => {
    loadNotes();
  }, []);

  async function addNote(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    try {
      await axios.post(API, {
        title,
        content,
        pinned: false,
        tags: [],
        color: "#fff1c9"
      });

      setTitle("");
      setContent("");
      await loadNotes();
    } catch (err) {
      console.error("Failed to create note:", err);
      alert("Could not create note. Please try again.");
    }
  }

  async function deleteNote(id) {
    try {
      await axios.delete(`${API}/${id}`);
      await loadNotes();
    } catch (err) {
      console.error("Failed to delete note:", err);
    }
  }

  async function editNote(note) {
    const newTitle = prompt("Edit title", note.title);
    if (newTitle === null || !newTitle.trim()) return;

    const newContent = prompt("Edit content", note.content);
    if (newContent === null || !newContent.trim()) return;

    try {
      await axios.put(`${API}/${note.id}`, {
        title: newTitle,
        content: newContent
      });

      await loadNotes();
    } catch (err) {
      console.error("Failed to edit note:", err);
    }
  }

  async function togglePin(note) {
    try {
      await axios.put(`${API}/${note.id}`, {
        pinned: !note.pinned
      });

      await loadNotes();
    } catch (err) {
      console.error("Failed to pin note:", err);
    }
  }

  const visibleNotes = notes.filter(note => {
    const matchesSearch =
      `${note.title} ${note.content}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "pinned" && note.pinned);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">📝 NoteNest</div>

        <p className="side-label">WORKSPACE</p>

        <button
          className={filter === "all" ? "nav active" : "nav"}
          onClick={() => setFilter("all")}
        >
          🗂 All Notes
          <span>{notes.length}</span>
        </button>

        <button
          className={filter === "pinned" ? "nav active" : "nav"}
          onClick={() => setFilter("pinned")}
        >
          📌 Pinned Notes
        </button>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">N</div>
            <div>
              <strong>NoteNest User</strong>
              <small>Personal Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <span className="eyebrow">YOUR PERSONAL SPACE</span>
            <h1>My Notes <span>✦</span></h1>
            <p>Collect your thoughts. Organize your world.</p>
          </div>

          <div className="note-count">
            <span>✍️</span>
            {notes.length} notes
          </div>
        </div>

        <div className="welcome-banner">
          <div>
            <span className="banner-label">
              A LITTLE SPACE FOR BIG IDEAS
            </span>
            <h2>Make room for your creativity.</h2>
            <p>Capture your ideas before they fly away.</p>
          </div>
          <div className="banner-art">✏️📒✨</div>
        </div>

        <div className="section-heading">
          <h2>Create a note</h2>
          <span>YOUR IDEAS START HERE</span>
        </div>

        <form className="create-form" onSubmit={addNote}>
          <input
            placeholder="Give your note a title..."
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <textarea
            placeholder="What's on your mind today?"
            value={content}
            onChange={e => setContent(e.target.value)}
          />

          <button type="submit">＋ Create Note</button>
        </form>

        <div className="section-heading notes-heading">
          <h2>Your collection</h2>
          <span>{visibleNotes.length} NOTES</span>
        </div>

        <input
          className="search-bar"
          placeholder="🔍  Search your notes..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="notes-grid">
          {visibleNotes.map((note, index) => (
            <article
              className={`pretty-note note-${index % 5}`}
              key={note.id}
            >
              <div className="card-top">
                <span className="card-icon">
                  {["🌷", "🌈", "🌼", "🦋", "☁️"][index % 5]}
                </span>
                {note.pinned && <span>📌</span>}
              </div>

              <h3>{note.title}</h3>
              <p>{note.content}</p>

              <div className="card-actions">
                <button onClick={() => editNote(note)}>✏️ Edit</button>
                <button onClick={() => togglePin(note)}>
                  {note.pinned ? "Unpin" : "📌 Pin"}
                </button>
                <button onClick={() => deleteNote(note.id)}>🗑</button>
              </div>
            </article>
          ))}
        </div>

        {visibleNotes.length === 0 && (
          <div className="empty-state">
            <div>🌸</div>
            <h3>Your collection is waiting</h3>
            <p>Create your first note and let your ideas bloom.</p>
          </div>
        )}
      </main>
    </div>
  );
}
