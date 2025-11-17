import express from 'express';
import Article from '../models/Article.js';
import { authenticate, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get articles with role-based visibility
// - admin/editor: all articles
// - author: all published articles + own (any status)
// - viewer: only published articles
router.get('/', authenticate, async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'viewer') {
      filter = { status: 'published' };
    } else if (req.user.role === 'author') {
      filter = {
        $or: [{ status: 'published' }, { author: req.user.id }],
      };
    }

    const articles = await Article.find(filter).populate('author', 'name email role');
    return res.json(articles);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Create article
router.post('/', authenticate, authorizeRoles('admin', 'editor', 'author'), async (req, res) => {
  try {
    const { title, content, status } = req.body;
    const article = await Article.create({
      title,
      content,
      status: status || 'draft',
      author: req.user.id,
    });
    return res.status(201).json(article);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Update article
router.put('/:id', authenticate, authorizeRoles('admin', 'editor', 'author'), async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });

    if (req.user.role === 'author' && article.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: not your article' });
    }

    const { title, content, status } = req.body;
    if (title !== undefined) article.title = title;
    if (content !== undefined) article.content = content;
    if (status !== undefined) article.status = status;

    await article.save();
    return res.json(article);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

// Delete article
router.delete('/:id', authenticate, authorizeRoles('admin', 'editor'), async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ message: 'Article not found' });

    await article.deleteOne();
    return res.json({ message: 'Article deleted' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
});

export default router;
