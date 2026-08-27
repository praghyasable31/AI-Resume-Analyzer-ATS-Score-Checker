const express = require('express');
const router = express.Router();
const { calculateAtsScore } = require('../utils/atsScorer');

// POST /api/ats/analyze
router.post('/analyze', (req, res) => {
  const { resumeText, jobDescription } = req.body || {};

  // Validate resumeText
  if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Valid extracted resume text is required for ATS keyword analysis.'
    });
  }

  // Validate jobDescription
  if (!jobDescription || typeof jobDescription !== 'string' || jobDescription.trim().length < 50) {
    return res.status(400).json({
      success: false,
      message: 'A valid job description containing at least 50 characters is required for ATS keyword analysis.'
    });
  }

  try {
    const result = calculateAtsScore(resumeText.trim(), jobDescription.trim());
    return res.status(200).json(result);
  } catch (error) {
    console.error('ATS Analysis Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to perform ATS keyword analysis.'
    });
  }
});

module.exports = router;
