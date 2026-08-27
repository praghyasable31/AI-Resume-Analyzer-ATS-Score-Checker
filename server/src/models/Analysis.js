const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
  resumeFileName: {
    type: String,
    default: 'resume.pdf',
    trim: true
  },
  resumeTextLength: {
    type: Number,
    default: 0
  },
  jobDescription: {
    type: String,
    required: true,
    trim: true
  },
  atsScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  scoreBreakdown: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  matchedKeywords: {
    type: [String],
    default: []
  },
  missingKeywords: {
    type: [String],
    default: []
  },
  partialKeywords: {
    type: mongoose.Schema.Types.Mixed,
    default: []
  },
  stackAnalysis: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  resumeQualityScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  aiSuggestions: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Analysis', AnalysisSchema);
