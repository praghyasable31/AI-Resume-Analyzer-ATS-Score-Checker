const express = require('express');
const router = express.Router();
const { analyzeResumeQuality } = require('../utils/resumeAnalyzer');

// POST /api/resume-analysis/analyze
router.post('/analyze', (req, res) => {
  const { resumeText } = req.body || {};

  // Validate resumeText
  if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid extracted resume text is required for quality analysis.'
    });
  }

  try {
    const result = analyzeResumeQuality(resumeText.trim());
    return res.status(200).json(result);
  } catch (error) {
    console.error('Resume Quality Analysis Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to perform resume quality analysis.'
    });
  }
});

module.exports = router;
