const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const port = process.env.PORT || 4000;

const DATA_DIR = path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOAD_DIR));

const users = [
  { id: 'user1', name: 'Alice' },
  { id: 'user2', name: 'Bob' }
];

function getDocumentPath(id) {
  return path.join(DATA_DIR, `${id}.json`);
}

function readDocument(id) {
  const filePath = getDocumentPath(id);
  if (!fs.existsSync(filePath)) return null;
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeDocument(doc) {
  fs.writeFileSync(getDocumentPath(doc.id), JSON.stringify(doc, null, 2));
}

app.get('/api/users', (req, res) => res.json(users));

app.get('/api/docs', (req, res) => {
  const userId = req.query.user;
  const docs = fs.readdirSync(DATA_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf-8')))
    .filter((doc) => doc.owner === userId || (doc.sharedWith || []).includes(userId));
  res.json(docs);
});

app.get('/api/docs/:id', (req, res) => {
  const doc = readDocument(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  res.json(doc);
});

app.post('/api/docs', (req, res) => {
  const { title, content, owner } = req.body;
  if (!title || !owner) {
    return res.status(400).json({ error: 'title and owner are required' });
  }
  const id = `doc-${Date.now()}`;
  const doc = { id, title, content: content || '', owner, sharedWith: [], attachments: [] };
  writeDocument(doc);
  res.status(201).json(doc);
});

app.put('/api/docs/:id', (req, res) => {
  const existing = readDocument(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Document not found' });
  const { title, content } = req.body;
  existing.title = title ?? existing.title;
  existing.content = content ?? existing.content;
  writeDocument(existing);
  res.json(existing);
});

app.post('/api/docs/:id/share', (req, res) => {
  const doc = readDocument(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  const userId = req.body.userId;
  if (!userId || !users.some((u) => u.id === userId)) {
    return res.status(400).json({ error: 'Valid userId required' });
  }
  if (doc.owner === userId) {
    return res.status(400).json({ error: 'Owner already has access' });
  }
  doc.sharedWith = Array.from(new Set([...(doc.sharedWith || []), userId]));
  writeDocument(doc);
  res.json(doc);
});

const upload = multer({ dest: UPLOAD_DIR });

app.post('/api/docs/:id/upload', upload.single('file'), (req, res) => {
  const doc = readDocument(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const attachment = {
    id: `${Date.now()}`,
    originalName: req.file.originalname,
    url: `/uploads/${req.file.filename}`
  };
  doc.attachments = doc.attachments || [];
  doc.attachments.push(attachment);
  writeDocument(doc);
  res.json({ attachment, doc });
});

app.get('/api/docs/:id/attachments', (req, res) => {
  const doc = readDocument(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found' });
  res.json(doc.attachments || []);
});

if (process.env.NODE_ENV === 'production') {
  const clientDist = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) {
        return res.status(404).json({ error: 'API not found' });
      }
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

module.exports = app;
