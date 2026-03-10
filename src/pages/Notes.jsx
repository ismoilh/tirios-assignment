import { useEffect, useState } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3099/api/notes',
});

function Notes() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadNotes = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await api.get('/');
        setNotes(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error('Failed to load notes', err?.response || err);
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Failed to load notes';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
    loadNotes();
  }, []);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    try {
      setLoading(true);
      setError('');

      if (editingId == null) {
        const response = await api.post('/', { title, content });
        setNotes((prev) => [...prev, response.data]);
      } else {
        const response = await api.put(`/${editingId}`, { title, content });
        setNotes((prev) =>
          prev.map((note) => (note.id === editingId ? response.data : note))
        );
      }

      resetForm();
    } catch (err) {
      console.error('Failed to save note', err?.response || err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to save note';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content || '');
  };

  const handleDelete = async (id) => {
    try {
      setLoading(true);
      setError('');
      await api.delete(`/${id}`);
      setNotes((prev) => prev.filter((note) => note.id !== id));
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      console.error('Failed to delete note', err?.response || err);
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Failed to delete note';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-8">
      <h1 className="text-3xl font-bold mb-4">Notes API Demo</h1>
      <p className="text-secondary-600 mb-6">
        CRUD API for notes. All data is stored only in
        server memory and will reset when the backend restarts.
      </p>

      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-xl font-semibold">
            {editingId == null ? 'Create Note' : 'Edit Note'}
          </h2>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My first note"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Content</label>
            <textarea
              className="w-full border border-gray-300 rounded px-3 py-2 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Some details about this note..."
            />
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="btn disabled:opacity-60"
            >
              {editingId == null ? 'Create' : 'Save Changes'}
            </button>
            {editingId != null && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div>
          <h2 className="text-xl font-semibold mb-4">All Notes</h2>
          {loading && notes.length === 0 && (
            <p className="text-secondary-600">Loading...</p>
          )}
          {!loading && notes.length === 0 && (
            <p className="text-secondary-600">No notes yet. Create your first one!</p>
          )}
          <ul className="space-y-3">
            {notes.map((note) => (
              <li
                key={note.id}
                className="border border-gray-200 rounded p-4 flex justify-between items-start gap-4"
              >
                <div>
                  <h3 className="font-semibold">{note.title}</h3>
                  {note.content && (
                    <p className="text-secondary-600 mt-1 whitespace-pre-wrap">
                      {note.content}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-2">
                    ID: {note.id}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    className="text-sm text-primary-600 hover:underline"
                    onClick={() => handleEdit(note)}
                  >
                    Edit
                  </button>
                  <button
                    className="text-sm text-red-600 hover:underline"
                    onClick={() => handleDelete(note.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Notes;

