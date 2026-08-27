const express = require('express');
const router = express.Router();

// In-memory storage for the received job description
let currentJobDescription = '';

// POST /api/job-description
router.post('/', (req, res) => {
  const { jobDescription } = req.body || {};

  if (!jobDescription || typeof jobDescription !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Job description is required.'
    });
  }

  const trimmedText = jobDescription.trim();

  if (trimmedText.length < 50) {
    return res.status(400).json({
      success: false,
      message: 'Job description must be at least 50 characters long.'
    });
  }

  currentJobDescription = trimmedText;

  return res.status(200).json({
    success: true,
    message: 'Job description saved successfully!',
    characterCount: trimmedText.length,
    jobDescription: currentJobDescription
  });
});

// GET /api/job-description (Retrieve current job description in memory)
router.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    jobDescription: currentJobDescription,
    characterCount: currentJobDescription.length
  });
});

module.exports = router;
