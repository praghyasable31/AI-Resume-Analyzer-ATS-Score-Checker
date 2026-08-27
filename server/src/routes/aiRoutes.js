const express = require('express');
const router = express.Router();
const { generateResumeSuggestions } = require('../services/geminiService');

// POST /api/ai/resume-suggestions
router.post('/resume-suggestions', async (req, res) => {
  const {
    resumeText,
    jobDescription,
    atsScore,
    resumeQualityScore,
    missingKeywords
  } = req.body || {};

  // Validate Input
  if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid resume text is required.'
    });
  }

  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 50) {
    return res.status(400).json({
      success: false,
      message: 'Job description must be at least 50 characters long.'
    });
  }

  try {
    const result = await generateResumeSuggestions({
      resumeText,
      jobDescription,
      atsScore: typeof atsScore === 'number' ? atsScore : 0,
      resumeQualityScore: typeof resumeQualityScore === 'number' ? resumeQualityScore : 0,
      missingKeywords: Array.isArray(missingKeywords) ? missingKeywords : []
    });

    if (!result.success) {
      // Return HTTP 200 with success: false or HTTP 500 cleanly without leaking internal secrets
      return res.status(200).json({
        success: false,
        message: result.message || 'AI suggestions are temporarily unavailable.',
        errorType: result.errorType || 'API_ERROR'
      });
    }

    return res.status(200).json(result);

  } catch (err) {
    console.error('AI Route Error:', err.message || err);
    return res.status(500).json({
      success: false,
      message: 'AI suggestions are temporarily unavailable.'
    });
  }
});

module.exports = router;
