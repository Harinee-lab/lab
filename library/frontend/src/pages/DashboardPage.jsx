import React, { useEffect, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../state/AuthContext.jsx';

export default function DashboardPage() {
  const { user, token } = useAuth();
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [error, setError] = useState('');

  const canManageBooks = user.role === 'admin' || user.role === 'librarian';

  const apiWithAuth = () => {
    return api.create({
      baseURL: api.defaults.baseURL,
      headers: { Authorization: `Bearer ${token}` },
    });
  };

  const loadBooks = async () => {
    try {
      const client = apiWithAuth();
      const res = await client.get('/books');
      setBooks(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load books');
    }
  };

  useEffect(() => {
    loadBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!canManageBooks) return;
    try {
      const client = apiWithAuth();
      await client.post('/books', { title, author, isbn });
      setTitle('');
      setAuthor('');
      setIsbn('');
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add book');
    }
  };

  const borrowBook = async (id) => {
    try {
      const client = apiWithAuth();
      await client.post(`/books/${id}/borrow`);
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to borrow book');
    }
  };

  const returnBook = async (id) => {
    try {
      const client = apiWithAuth();
      await client.post(`/books/${id}/return`);
      loadBooks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to return book');
    }
  };

  return (
    <div className="dashboard">
      <h2>Dashboard</h2>
      {error && <p className="error">{error}</p>}

      {canManageBooks && (
        <div className="card">
          <h3>Add Book</h3>
          <form onSubmit={handleAddBook} className="form-inline">
            <input
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
            <input
              placeholder="Author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />
            <input
              placeholder="ISBN (optional)"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
            />
            <button type="submit">Add</button>
          </form>
        </div>
      )}

      <div className="card">
        <h3>Books</h3>
        <table className="books-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>ISBN</th>
              <th>Status</th>
              <th>Borrower</th>
              <th>Due Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b._id}>
                <td>{b.title}</td>
                <td>{b.author}</td>
                <td>{b.isbn}</td>
                <td>{b.status}</td>
                <td>{b.borrowedBy ? b.borrowedBy.name : '-'}</td>
                <td>{b.dueDate ? new Date(b.dueDate).toLocaleDateString() : '-'}</td>
                <td>
                  {b.status === 'available' && user.role === 'member' && (
                    <button onClick={() => borrowBook(b._id)}>Borrow</button>
                  )}
                  {b.status === 'borrowed' && (
                    <button onClick={() => returnBook(b._id)}>Return</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
