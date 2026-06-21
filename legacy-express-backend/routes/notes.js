const express = require('express');
const path = require('path');
const fs = require('fs');
const upload = require('../middleware/upload');

const router = express.Router();

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

router.post('/upload', upload.single('note'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const userId = req.headers['x-user-id'] || 'guest';
  res.json({
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size,
    url: `/uploads/${userId}/${req.file.filename}`
  });
});

router.get('/', (req, res) => {
  const userId = req.headers['x-user-id'] || 'guest';
  const userDir = path.join(UPLOADS_DIR, userId.toString());
  if (!fs.existsSync(userDir)) {
    return res.json([]);
  }
  fs.readdir(userDir, (err, files) => {
    if (err) return res.status(500).json({ error: 'Unable to read uploads' });
    const list = files.map(f => {
      const stat = fs.statSync(path.join(userDir, f));
      return {
        filename: f,
        url: `/uploads/${userId}/${f}`,
        size: stat.size,
        uploadedAt: stat.ctime
      };
    });
    res.json(list.reverse());
  });
});

router.delete('/', express.json(), (req, res) => {
  const { filename } = req.body;
  if (!filename) return res.status(400).json({ error: 'filename required' });
  const userId = req.headers['x-user-id'] || 'guest';
  const target = path.join(UPLOADS_DIR, userId.toString(), path.basename(filename));
  fs.unlink(target, (err) => {
    if (err) return res.status(500).json({ error: 'Unable to delete file' });
    res.json({ success: true });
  });
});

// Return extracted text for a given uploaded file (txt or pdf)
router.get('/content', async (req, res) => {
  const { filename } = req.query;
  if (!filename) return res.status(400).json({ error: 'filename required' });

  // Prevent path traversal
  const safeName = path.basename(filename);
  const userId = req.headers['x-user-id'] || 'guest';
  const target = path.join(UPLOADS_DIR, userId.toString(), safeName);

  try {
    await fs.promises.access(target, fs.constants.R_OK);
  } catch (err) {
    return res.status(404).json({ error: 'file not found' });
  }

  const ext = path.extname(safeName).toLowerCase();

  try {
    if (ext === '.txt') {
      const data = await fs.promises.readFile(target, 'utf8');
      return res.json({ text: data });
    }

    if (ext === '.pdf') {
      // Lazy-require pdf-parse so server still runs if module missing
      let pdf;
      try {
        pdf = require('pdf-parse');
      } catch (e) {
        return res.status(500).json({ error: 'pdf-parse module not installed on server' });
      }
      const dataBuffer = await fs.promises.readFile(target);
      const parsed = await pdf(dataBuffer);
      return res.json({ text: parsed && parsed.text ? parsed.text : '' });
    }

    return res.status(400).json({ error: 'unsupported file type' });
  } catch (err) {
    console.error('Error extracting content for', safeName, err && err.message);
    return res.status(500).json({ error: 'unable to extract text from file' });
  }
});

module.exports = router;
