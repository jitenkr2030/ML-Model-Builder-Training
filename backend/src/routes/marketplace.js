import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { DatabaseService } from '../services/database.js';

const router = express.Router();
const db = new DatabaseService();

// GET /api/marketplace/models - Browse marketplace models
router.get('/models', authMiddleware, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      category, 
      price_min, 
      price_max, 
      rating_min,
      search 
    } = req.query;
    
    const models = await db.searchMarketplaceModels({
      page: parseInt(page),
      limit: parseInt(limit),
      category,
      price_min: parseFloat(price_min),
      price_max: parseFloat(price_max),
      rating_min: parseFloat(rating_min),
      search
    });
    
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch marketplace models' });
  }
});

// GET /api/marketplace/models/:id - Get marketplace model details
router.get('/models/:id', authMiddleware, async (req, res) => {
  try {
    const model = await db.getMarketplaceModel(req.params.id);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }
    
    res.json(model);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch model details' });
  }
});

// POST /api/marketplace/models/:id/purchase - Purchase model
router.post('/models/:id/purchase', authMiddleware, async (req, res) => {
  try {
    const model = await db.getMarketplaceModel(req.params.id);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }
    
    // Check if user already owns this model
    const existingPurchase = await db.getUserModelPurchase(req.user.id, req.params.id);
    if (existingPurchase) {
      return res.status(400).json({ error: 'You already own this model' });
    }
    
    // Create purchase record
    const purchase = await db.createModelPurchase({
      user_id: req.user.id,
      model_id: req.params.id,
      price: model.price,
      payment_status: 'completed'
    });
    
    // Add model to user's library
    await db.addModelToUserLibrary(req.user.id, req.params.id);
    
    res.json({ 
      message: 'Model purchased successfully', 
      purchase_id: purchase.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to purchase model' });
  }
});

// POST /api/marketplace/models/:id/review - Review model
router.post('/models/:id/review', authMiddleware, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    
    await db.createModelReview({
      user_id: req.user.id,
      model_id: req.params.id,
      rating,
      comment
    });
    
    res.json({ message: 'Review submitted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// GET /api/marketplace/categories - Get model categories
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const categories = await db.getMarketplaceCategories();
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// GET /api/marketplace/my/models - Get user's published models
router.get('/my/models', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    
    const models = await db.getUserPublishedModels(req.user.id, {
      page: parseInt(page),
      limit: parseInt(limit)
    });
    
    res.json(models);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch your models' });
  }
});

// POST /api/marketplace/publish - Publish model to marketplace
router.post('/publish', authMiddleware, async (req, res) => {
  try {
    const { 
      model_id,
      name,
      description,
      category,
      price,
      tags,
      is_public = true
    } = req.body;
    
    // Validate required fields
    if (!model_id || !name || !description || !category || price === undefined) {
      return res.status(400).json({ 
        error: 'model_id, name, description, category, and price are required' 
      });
    }
    
    // Verify user owns the model
    const model = await db.getUserModel(model_id, req.user.id);
    if (!model) {
      return res.status(404).json({ error: 'Model not found or access denied' });
    }
    
    // Create marketplace listing
    const listing = await db.createMarketplaceListing({
      model_id,
      name,
      description,
      category,
      price: parseFloat(price),
      tags: JSON.stringify(tags || []),
      is_public,
      user_id: req.user.id
    });
    
    res.json({ 
      message: 'Model published to marketplace successfully', 
      listing_id: listing.id 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to publish model' });
  }
});

// PUT /api/marketplace/models/:id/listing - Update marketplace listing
router.put('/models/:id/listing', authMiddleware, async (req, res) => {
  try {
    const { name, description, category, price, tags, is_public } = req.body;
    
    await db.updateMarketplaceListing(req.params.id, {
      name,
      description,
      category,
      price: price ? parseFloat(price) : undefined,
      tags: tags ? JSON.stringify(tags) : undefined,
      is_public
    }, req.user.id);
    
    res.json({ message: 'Listing updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// DELETE /api/marketplace/models/:id/listing - Remove from marketplace
router.delete('/models/:id/listing', authMiddleware, async (req, res) => {
  try {
    await db.removeFromMarketplace(req.params.id, req.user.id);
    res.json({ message: 'Model removed from marketplace successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove model from marketplace' });
  }
});

// GET /api/marketplace/analytics - Get marketplace analytics
router.get('/analytics', authMiddleware, async (req, res) => {
  try {
    const analytics = await db.getUserMarketplaceAnalytics(req.user.id);
    res.json(analytics);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch marketplace analytics' });
  }
});

export default router;