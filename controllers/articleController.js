const Joi = require('joi');
const Article = require('../models/Article');

// Joi validation schema for articles
const articleSchema = Joi.object({
    title: Joi.string().trim().min(1).max(255).required()
        .messages({ 'string.max': 'Title is required (max 255 chars)', 'any.required': 'Title is required' }),
    content: Joi.string().required()
        .messages({ 'any.required': 'Content is required' }),
    category: Joi.string().valid('Tech', 'AI', 'Backend', 'Frontend', 'DevOps', 'Other').required()
        .messages({ 'any.only': 'Invalid category' }),
    summary: Joi.string().allow('', null).optional(),
    tags: Joi.string().allow('', null).optional(),
});

// GET /api/articles — list with search & filter
const getArticles = async (req, res) => {
    try {
        const { q, category, tag, page = 1, limit = 12 } = req.query;
        const where = {};

        if (q) where.search = q;
        if (category && category !== 'All') where.category = category;
        if (tag) where.tag = tag;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        const [articles, total] = await Promise.all([
            Article.findAll({ where, limit: parseInt(limit), offset }),
            Article.count(where),
        ]);

        res.json({
            articles,
            total,
            page: parseInt(page),
            totalPages: Math.ceil(total / parseInt(limit)),
        });
    } catch (error) {
        console.error('Get articles error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /api/articles/:id — single article
const getArticleById = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({ message: 'Article not found' });
        }

        res.json({ article });
    } catch (error) {
        console.error('Get article error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// POST /api/articles — create
const createArticle = async (req, res) => {
    try {
        const { error, value } = articleSchema.validate(req.body, { abortEarly: true });
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const { title, content, summary, category, tags } = value;

        const article = await Article.create({
            title,
            content,
            summary,
            category,
            tags,
            authorId: req.user.id,
        });

        res.status(201).json({ message: 'Article created successfully', article });
    } catch (error) {
        console.error('Create article error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// PUT /api/articles/:id — update (author only)
const updateArticle = async (req, res) => {
    try {
        const existing = await Article.findRawById(req.params.id);

        if (!existing) {
            return res.status(404).json({ message: 'Article not found' });
        }

        if (existing.authorId !== req.user.id) {
            return res.status(403).json({ message: 'You can only edit your own articles' });
        }

        const { title, content, summary, category, tags } = req.body;

        const article = await Article.update(req.params.id, {
            title: title || existing.title,
            content: content || existing.content,
            summary: summary !== undefined ? summary : existing.summary,
            category: category || existing.category,
            tags: tags !== undefined ? tags : existing.tags,
        });

        res.json({ message: 'Article updated successfully', article });
    } catch (error) {
        console.error('Update article error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// DELETE /api/articles/:id — delete (author only)
const deleteArticle = async (req, res) => {
    try {
        const existing = await Article.findRawById(req.params.id);

        if (!existing) {
            return res.status(404).json({ message: 'Article not found' });
        }

        if (existing.authorId !== req.user.id) {
            return res.status(403).json({ message: 'You can only delete your own articles' });
        }

        await Article.delete(req.params.id);
        res.json({ message: 'Article deleted successfully' });
    } catch (error) {
        console.error('Delete article error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// GET /api/articles/user/me — current user's articles
const getMyArticles = async (req, res) => {
    try {
        const articles = await Article.findAll({
            where: { authorId: req.user.id },
        });

        res.json({ articles });
    } catch (error) {
        console.error('Get my articles error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

module.exports = {
    getArticles,
    getArticleById,
    createArticle,
    updateArticle,
    deleteArticle,
    getMyArticles,
};
