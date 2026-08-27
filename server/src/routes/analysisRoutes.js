const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const Analysis = require('../models/Analysis');

/**
 * POST /api/analysis-history
 * Save a complete analysis result to MongoDB history
 */
router.post('/', async (req, res) => {
  try {
    const {
      resumeFileName,
      resumeTextLength,
      jobDescription,
      atsScore,
      scoreBreakdown,
      matchedKeywords,
      missingKeywords,
      partialKeywords,
      stackAnalysis,
      resumeQualityScore,
      aiSuggestions
    } = req.body || {};

    // Input Validation
    if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid job description is required to save analysis history.'
      });
    }

    if (typeof atsScore !== 'number' || atsScore < 0 || atsScore > 100) {
      return res.status(400).json({
        success: false,
        message: 'Valid ATS score (0-100) is required.'
      });
    }

    const newAnalysis = new Analysis({
      resumeFileName: typeof resumeFileName === 'string' && resumeFileName.trim() ? resumeFileName.trim() : 'resume.pdf',
      resumeTextLength: typeof resumeTextLength === 'number' ? resumeTextLength : 0,
      jobDescription: jobDescription.trim(),
      atsScore,
      scoreBreakdown: scoreBreakdown || {},
      matchedKeywords: Array.isArray(matchedKeywords) ? matchedKeywords : [],
      missingKeywords: Array.isArray(missingKeywords) ? missingKeywords : [],
      partialKeywords: partialKeywords || [],
      stackAnalysis: stackAnalysis || {},
      resumeQualityScore: typeof resumeQualityScore === 'number' ? resumeQualityScore : 0,
      aiSuggestions: aiSuggestions || null
    });

    const saved = await newAnalysis.save();

    return res.status(201).json({
      success: true,
      message: 'Analysis history saved successfully.',
      data: saved
    });
  } catch (error) {
    console.error('Analysis History POST Error:', error.message || error);
    return res.status(500).json({
      success: false,
      message: 'Failed to save analysis history to database.'
    });
  }
});

/**
 * GET /api/analysis-history
 * Fetch all analysis history records sorted newest first
 */
router.get('/', async (req, res) => {
  try {
    const history = await Analysis.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error('Analysis History GET Error:', error.message || error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch analysis history.'
    });
  }
});

/**
 * GET /api/analysis-history/:id
 * Fetch a single analysis history record by ID
 */
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid analysis history ID format.'
    });
  }

  try {
    const item = await Analysis.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Analysis history item not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Analysis History GET By ID Error:', error.message || error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch analysis history item.'
    });
  }
});

/**
 * DELETE /api/analysis-history/:id
 * Delete an analysis history record by ID
 */
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid analysis history ID format.'
    });
  }

  try {
    const deletedItem = await Analysis.findByIdAndDelete(id);
    if (!deletedItem) {
      return res.status(404).json({
        success: false,
        message: 'Analysis history item not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Analysis history item deleted successfully.',
      id: id
    });
  } catch (error) {
    console.error('Analysis History DELETE Error:', error.message || error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete analysis history item.'
    });
  }
});

module.exports = router;
