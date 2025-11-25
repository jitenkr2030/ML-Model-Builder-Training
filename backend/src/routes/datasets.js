import express from 'express';
import multer from 'multer';
import path from 'path';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';

const router = express.Router();
const db = new DatabaseService();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/datasets/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.csv', '.json', '.xlsx', '.xls', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only CSV, JSON, Excel, and TXT files are allowed.'));
    }
  }
});

// GET /api/datasets - List all datasets for user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, format } = req.query;
    
    const datasets = await db.listUserDatasets(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      format
    });
    
    res.json(datasets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch datasets' });
  }
});

// POST /api/datasets/upload - Upload new dataset
router.post('/upload', authMiddleware, upload.single('dataset'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const { name, description, tags } = req.body;
    
    const dataset = await db.createDataset({
      name,
      description,
      tags: tags ? JSON.parse(tags) : [],
      file_path: req.file.path,
      file_size: req.file.size,
      file_format: path.extname(req.file.originalname).toLowerCase().replace('.', ''),
      user_id: req.user.id
    });
    
    res.json({ message: 'Dataset uploaded successfully', dataset });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload dataset' });
  }
});

// GET /api/datasets/:id - Get specific dataset
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const dataset = await db.getDatasetById(req.params.id);
    
    if (!dataset || dataset.user_id !== req.user.id) {
      return res.status(404).json({ error: 'Dataset not found' });
    }
    
    res.json(dataset);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dataset' });
  }
});

// DELETE /api/datasets/:id - Delete dataset
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    await db.deleteDataset(req.params.id, req.user.id);
    res.json({ message: 'Dataset deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete dataset' });
  }
});

// POST /api/datasets/:id/preview - Preview dataset
router.post('/:id/preview', authMiddleware, async (req, res) => {
  try {
    const { rows = 10 } = req.body;
    const preview = await db.previewDataset(req.params.id, parseInt(rows));
    
    res.json(preview);
  } catch (error) {
    res.status(500).json({ error: 'Failed to preview dataset' });
  }
});

// POST /api/datasets/:id/analyze - Analyze dataset
router.post('/:id/analyze', authMiddleware, async (req, res) => {
  try {
    const analysis = await db.analyzeDataset(req.params.id);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: 'Failed to analyze dataset' });
  }
});

// PUT /api/datasets/:id - Update dataset metadata
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { name, description, tags } = req.body;
    
    await db.updateDataset(req.params.id, {
      name,
      description,
      tags: JSON.stringify(tags || [])
    });
    
    res.json({ message: 'Dataset updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update dataset' });
  }
});

export default router;