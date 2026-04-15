import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';

const router = express.Router();

const uploadsDir = path.resolve('server', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname).toLowerCase();
    const baseRaw = path.basename(file.originalname, ext);
    const base = baseRaw.replace(/[^a-z0-9_-]/gi, '_').slice(0, 64) || 'upload';
    const id = crypto.randomUUID();
    cb(null, `${base}_${timestamp}_${id}${ext}`);
  }
});

const allowedExt = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.mp4', '.webm', '.pdf']);
const allowedMime = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'application/pdf',
]);

const upload = multer({
  storage,
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExt.has(ext) || !allowedMime.has(String(file.mimetype || '').toLowerCase())) {
      return cb(new Error('Unsupported file type'));
    }
    return cb(null, true);
  },
  limits: {
    fileSize: 1024 * 1024 * 200
  }
});

router.post('/upload', (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const status = err instanceof multer.MulterError ? 400 : 415;
      return res.status(status).json({ error: err.message || 'Upload failed' });
    }
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });
    const publicPath = `/uploads/${file.filename}`;
    return res.json({ filename: file.filename, url: publicPath });
  });
});

export default router;
