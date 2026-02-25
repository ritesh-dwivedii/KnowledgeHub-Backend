const { improveContent, generateSummary, suggestTags } = require('../services/geminiService');

const improve = async (req, res) => {
    try {
        const { content, mode } = req.body;

        if (!content) {
            return res.status(400).json({ message: 'Content is required' });
        }

        const validModes = ['rewrite', 'grammar', 'concise', 'title'];
        const selectedMode = validModes.includes(mode) ? mode : 'rewrite';

        const result = await improveContent(content, selectedMode);

        res.json({ result, mode: selectedMode });
    } catch (error) {
        console.error('AI improve error:', error);
        res.status(500).json({ message: 'AI service error. Please try again.' });
    }
};

const summarize = async (req, res) => {
    try {
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ message: 'Content is required' });
        }

        const summary = await generateSummary(content);

        res.json({ summary });
    } catch (error) {
        console.error('AI summarize error:', error);
        res.status(500).json({ message: 'AI service error. Please try again.' });
    }
};

const suggest = async (req, res) => {
    try {
        const { content } = req.body;

        if (!content) {
            return res.status(400).json({ message: 'Content is required' });
        }

        const tags = await suggestTags(content);

        res.json({ tags });
    } catch (error) {
        console.error('AI suggest tags error:', error);
        res.status(500).json({ message: 'AI service error. Please try again.' });
    }
};

module.exports = { improve, summarize, suggest };
