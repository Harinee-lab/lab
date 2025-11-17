import express from 'express';
import Book from '../models/Book.js';
import History from '../models/History.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const books = await Book.find().populate('borrowedBy', 'name email');
    return res.json(books);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/', authMiddleware, requireRole(['admin', 'librarian']), async (req, res) => {
  try {
    const { title, author, isbn } = req.body;
    const book = await Book.create({ title, author, isbn });
    return res.status(201).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/borrow', authMiddleware, requireRole(['member']), async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    if (book.status === 'borrowed') return res.status(400).json({ message: 'Book already borrowed' });

    book.status = 'borrowed';
    book.borrowedBy = req.user.id;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    book.dueDate = dueDate;
    await book.save();

    await History.create({
      user: req.user.id,
      book: book._id,
      action: 'borrow',
    });

    return res.json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/return', authMiddleware, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (book.status === 'available') {
      return res.status(400).json({ message: 'Book is not borrowed' });
    }

    if (req.user.role === 'member' && String(book.borrowedBy) !== req.user.id) {
      return res.status(403).json({ message: 'You did not borrow this book' });
    }

    book.status = 'available';
    book.borrowedBy = null;
    book.dueDate = null;
    await book.save();

    await History.create({
      user: req.user.id,
      book: book._id,
      action: 'return',
    });

    return res.json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
