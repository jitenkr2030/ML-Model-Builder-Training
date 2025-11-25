import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';
import { validationResult } from 'express-validator';

const router = express.Router();
const db = new DatabaseService();

// GET /api/users/profile - Get current user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Remove sensitive information
    const { password_hash, ...safeUser } = user;
    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user profile' });
  }
});

// PUT /api/users/profile - Update user profile
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { full_name, organization, preferences } = req.body;
    
    await db.updateUser(req.user.id, {
      full_name,
      organization,
      preferences: JSON.stringify(preferences || {})
    });
    
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// GET /api/users/preferences - Get user preferences
router.get('/preferences', authMiddleware, async (req, res) => {
  try {
    const user = await db.getUserById(req.user.id);
    res.json({ 
      preferences: user?.preferences ? JSON.parse(user.preferences) : {}
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch preferences' });
  }
});

// PUT /api/users/preferences - Update user preferences
router.put('/preferences', authMiddleware, async (req, res) => {
  try {
    const { preferences } = req.body;
    
    await db.updateUser(req.user.id, {
      preferences: JSON.stringify(preferences || {})
    });
    
    res.json({ message: 'Preferences updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

// GET /api/users/stats - Get user statistics
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const stats = await db.getUserStatistics(req.user.id);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

export default router;