const express = require('express');
const {
    getArticles,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle,
    getMyArticles,
} = require('../controllers/articleController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getArticles);

// Auth-required routes (order matters — /user/me before /:id)
router.get('/user/me', authenticate, getMyArticles);
router.get('/:id', getArticleById);
router.post('/', authenticate, createArticle);
router.put('/:id', authenticate, updateArticle);
router.delete('/:id', authenticate, deleteArticle);

module.exports = router;
