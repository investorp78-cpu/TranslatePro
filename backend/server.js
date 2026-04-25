const express = require('express');
const cors = require('cors');
const axios = require('axios');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));

// Rate limiting — 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// MyMemory contact email (optional — increases free limit from 5k to 10k chars/day)
const CONTACT_EMAIL = process.env.CONTACT_EMAIL || '';

// POST /api/translate
app.post('/api/translate', async (req, res) => {
  const { text, sourceLang, targetLang } = req.body;

  if (!text || !targetLang) {
    return res.status(400).json({ error: 'Missing required fields: text, targetLang.' });
  }

  if (!text.trim()) {
    return res.status(400).json({ error: 'Text cannot be empty.' });
  }

  if (text.length > 5000) {
    return res.status(400).json({ error: 'Text exceeds 5000 character limit.' });
  }

  const source = (!sourceLang || sourceLang === 'auto') ? 'autodetect' : sourceLang;
  const langpair = `${source}|${targetLang}`;

  try {
    const params = { q: text, langpair };
    if (CONTACT_EMAIL) params.de = CONTACT_EMAIL;

    const response = await axios.get('https://api.mymemory.translated.net/get', { params });
    const result = response.data;

    if (result.responseStatus !== 200) {
      throw new Error(result.responseDetails || 'Translation failed.');
    }

    // MyMemory returns detected language in matches when autodetect is used
    let detectedLang = null;
    if (source === 'autodetect' && result.matches && result.matches.length > 0) {
      const detected = result.matches[0]?.['last-used-date'];
      // Fall back to parsing responseDetails for detected language hint
      detectedLang = result.responseDetails?.match(/\[([a-z]{2})\]/i)?.[1] || null;
    }

    res.json({
      translatedText: result.responseData.translatedText,
      detectedSourceLanguage: detectedLang
    });

  } catch (err) {
    const msg = err.response?.data?.responseDetails || err.message || 'Translation failed.';
    res.status(500).json({ error: msg });
  }
});

// GET /api/health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '2.0.0', engine: 'MyMemory' });
});

app.listen(PORT, () => {
  console.log(`TranslatePro backend running on port ${PORT}`);
});
