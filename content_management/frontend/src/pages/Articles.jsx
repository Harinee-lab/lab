import React, { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', content: '', status: 'draft' });
  const [editingId, setEditingId] = useState(null);
  const { user } = useAuth();

  const canDelete = user?.role === 'admin' || user?.role === 'editor';

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/articles');
      setArticles(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/articles/${editingId}`, form);
      } else {
        await api.post('/articles', form);
      }
      setForm({ title: '', content: '', status: 'draft' });
      setEditingId(null);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    }
  };

  const handleEdit = (article) => {
    setEditingId(article._id);
    setForm({ title: article.title, content: article.content, status: article.status });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this article?')) return;
    try {
      await api.delete(`/articles/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h2>Articles</h2>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', maxWidth: 480, gap: 8 }}>
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />
        <textarea
          placeholder="Content"
          value={form.content}
          onChange={(e) => setForm({ ...form, content: e.target.value })}
          rows={4}
          required
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
        <button type="submit">{editingId ? 'Update' : 'Create'} Article</button>
      </form>

      {loading && <div>Loading...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}

      <ul style={{ marginTop: '1rem', padding: 0, listStyle: 'none' }}>
        {articles.map((a) => (
          <li
            key={a._id}
            style={{
              border: '1px solid #ccc',
              borderRadius: 4,
              padding: 8,
              marginBottom: 8,
            }}
          >
            <strong>{a.title}</strong> ({a.status})
            <div style={{ fontSize: 12, color: '#555' }}>
              by {a.author?.name} ({a.author?.role})
            </div>
            <p>{a.content}</p>
            <button onClick={() => handleEdit(a)} style={{ marginRight: 8 }}>
              Edit
            </button>
            {canDelete && (
              <button onClick={() => handleDelete(a._id)}>Delete</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
