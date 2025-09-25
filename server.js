require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const axios = require('axios');
const multer = require('multer');
const FormData = require('form-data');
const { getTranscript } = require('youtube-transcript');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PORT = process.env.PORT || 3000;
const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;
if (!OPENROUTER_KEY) {
  console.warn('Warning: OPENROUTER_API_KEY is not set. Proxy endpoints will fail without it.');
}

// Serve static front-end
app.use(express.static(path.join(__dirname)));

// Chat completions proxy
app.post('/api/chat', async (req, res) => {
  try {
    const payload = req.body;
    const url = process.env.OPENROUTER_URL || 'https://openrouter.ai/api/v1/chat/completions';

    const r = await axios.post(url, payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_KEY}`
      },
      timeout: 120000
    });

    res.json(r.data);
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
    res.status(500).json({ error: 'OpenRouter request failed', details: err.response ? err.response.data : err.message });
  }
});

// Transcribe/upload endpoint (accepts audio or any file to send to OpenRouter transcription if supported)
app.post('/api/transcribe', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const url = process.env.OPENROUTER_TRANSCRIBE_URL || 'https://openrouter.ai/api/v1/audio/transcriptions';
    const form = new FormData();
    form.append('file', req.file.buffer, req.file.originalname || 'upload');
    form.append('model', process.env.TRANSCRIBE_MODEL || 'whisper-1');

    const r = await axios.post(url, form, {
      headers: {
        ...form.getHeaders(),
        'Authorization': `Bearer ${OPENROUTER_KEY}`
      },
    });

    res.json(r.data);
  } catch (err) {
    console.error(err.response ? err.response.data : err.message);
    res.status(500).json({ error: 'Transcription failed', details: err.response ? err.response.data : err.message });
  }
});

// YouTube transcript fetch
app.get('/api/youtube', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: 'Missing url query param' });

    const idMatch = url.match(/[?&]v=([^&]+)/) || url.match(/youtu\.be\/([^?&]+)/);
    const videoId = idMatch ? idMatch[1] : null;
    if (!videoId) return res.status(400).json({ error: 'Could not extract video id' });

    const transcript = await getTranscript(videoId);
    // transcript is an array of { text, duration, offset }
    const text = transcript.map(t => t.text).join(' ');
    res.json({ text, raw: transcript });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch YouTube transcript', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
