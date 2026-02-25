const { GoogleGenerativeAI } = require('@google/generative-ai');

const getGeminiModel = () => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured');
    }
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    return genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
};

// Strip markdown code fences (```html ... ```) from Gemini responses
const cleanResponse = (text) => {
    return text.replace(/^```(?:html|HTML)?\s*\n?/gm, '').replace(/\n?```\s*$/gm, '').trim();
};

const improveContent = async (content, mode = 'rewrite') => {
    const model = getGeminiModel();

    const prompts = {
        rewrite: 'Rewrite the following content to be clearer and more professional. Return HTML formatted text. Keep the same meaning but improve the writing quality. Do NOT wrap the output in markdown code fences.',
        grammar: 'Fix all grammar and spelling errors in the following content. Return HTML formatted text. Keep the original style and meaning. Do NOT wrap the output in markdown code fences.',
        concise: 'Make the following content more concise while keeping key information. Return HTML formatted text. Do NOT wrap the output in markdown code fences.',
        title: 'Suggest a better, more engaging title for an article with the following content. Return ONLY the title text, no HTML, no quotes, no code fences.',
    };

    const prompt = `${prompts[mode] || prompts.rewrite}\n\nContent:\n${content.replace(/<[^>]*>/g, '').substring(0, 4000)}`;
    const result = await model.generateContent(prompt);
    return cleanResponse(result.response.text());
};

const generateSummary = async (content) => {
    const model = getGeminiModel();

    const prompt = `Generate a concise 2-3 sentence summary of the following article content. The summary should capture the key points and be suitable for display on an article card. Return plain text only, no HTML or code fences.\n\nContent:\n${content.replace(/<[^>]*>/g, '').substring(0, 4000)}`;
    const result = await model.generateContent(prompt);
    return cleanResponse(result.response.text());
};

const suggestTags = async (content) => {
    const model = getGeminiModel();

    const prompt = `Based on the following article content, suggest 3-5 relevant tags. Return ONLY a JSON array of strings, e.g. ["tag1","tag2","tag3"]. Tags should be lowercase, single or two words.\n\nContent:\n${content.replace(/<[^>]*>/g, '').substring(0, 4000)}`;
    const result = await model.generateContent(prompt);

    try {
        const text = cleanResponse(result.response.text());
        const match = text.match(/\[.*\]/s);
        return match ? JSON.parse(match[0]) : text.split(',').map(t => t.trim().replace(/["\[\]]/g, ''));
    } catch {
        return result.response.text().split(',').map(t => t.trim().replace(/["\[\]]/g, ''));
    }
};

module.exports = { improveContent, generateSummary, suggestTags };

