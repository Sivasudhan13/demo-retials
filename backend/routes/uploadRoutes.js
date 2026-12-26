const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, adminOrStaff } = require('../middleware/auth');

const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.png';
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '');
    cb(null, `${base}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

function buildUploadedResponse(file) {
  if (process.env.RENDER) {
    const buf = fs.readFileSync(file.path);
    const dataUrl = `data:${file.mimetype || 'image/jpeg'};base64,${buf.toString('base64')}`;
    fs.unlink(file.path, () => {});
    return { url: dataUrl, filename: file.filename };
  }
  return { url: `/uploads/${file.filename}`, filename: file.filename };
}

// POST /api/upload (Admin)
router.post('/', protect, adminOrStaff, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No image file uploaded' });
  }
  res.status(201).json(buildUploadedResponse(req.file));
});

// POST /api/upload/customer (Public customer feedback photo upload)
router.post('/customer', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No photo uploaded' });
  }
  res.status(201).json(buildUploadedResponse(req.file));
});

module.exports = router;
