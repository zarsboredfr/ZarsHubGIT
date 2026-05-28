require('dotenv').config();
const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'please-change-this-key';
const DATA_FILE = path.join(__dirname, 'links.json');

app.use(express.json());
app.use(express.static(path.join(__dirname)));

async function readLinks() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function writeLinks(links) {
  await fs.writeFile(DATA_FILE, JSON.stringify(links, null, 2), 'utf8');
}

function requireAuth(req, res, next) {
  const authHeader = req.get('Authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!token || token !== ADMIN_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}

app.get('/api/links', async (req, res) => {
  try {
    const links = await readLinks();
    res.json(links);
  } catch (error) {
    res.status(500).json({ error: 'Could not read links' });
  }
});

app.post('/api/links', requireAuth, async (req, res) => {
  const { label, url, desc, category } = req.body;

  if (!label || !url || typeof label !== 'string' || typeof url !== 'string') {
    return res.status(400).json({ error: 'label and url are required' });
  }

  if (!/^https?:\/\//i.test(url)) {
    return res.status(400).json({ error: 'url must start with http:// or https://' });
  }

  const sanitizedLink = {
    id: Date.now(),
    label: label.trim(),
    url: url.trim(),
    desc: typeof desc === 'string' ? desc.trim() : '',
    category: typeof category === 'string' ? category.trim() : 'general',
    added: new Date().toLocaleDateString('en-US')
  };

  try {
    const links = await readLinks();
    links.push(sanitizedLink);
    await writeLinks(links);
    res.status(201).json(sanitizedLink);
  } catch (error) {
    res.status(500).json({ error: 'Could not save link' });
  }
});

app.delete('/api/links/:id', requireAuth, async (req, res) => {
  const linkId = Number(req.params.id);
  if (Number.isNaN(linkId)) {
    return res.status(400).json({ error: 'Invalid link id' });
  }

  try {
    const links = await readLinks();
    const filtered = links.filter(link => link.id !== linkId);
    if (filtered.length === links.length) {
      return res.status(404).json({ error: 'Link not found' });
    }

    await writeLinks(filtered);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Could not delete link' });
  }
});

app.listen(PORT, () => {
  console.log(`ZarsHub server running on http://localhost:${PORT}`);
  if (ADMIN_API_KEY === 'please-change-this-key') {
    console.warn('WARNING: ADMIN_API_KEY is using the default value. Set a strong key via environment variables.');
  }
});
