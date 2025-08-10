const express = require('express');
const router = express.Router();
const aiService = require('../services/aiService');

// Generate caption/alt suggestions for an uploaded image URL (or pass imageBase64)
router.post('/caption', async (req, res, next) => {
  try {
    // input: { imageUrl } or { imageBase64 }
    const { imageUrl, imageBase64, context } = req.body;
    const result = await aiService.generateCaptions({ imageUrl, imageBase64, context });
    res.json(result);
  } catch (err) { next(err); }
});

module.exports = router;
