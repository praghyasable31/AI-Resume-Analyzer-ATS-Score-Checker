/**
 * Resume Quality & Section Analysis Utility
 * Deterministic Javascript evaluation of resume sections, contact completeness,
 * content quality signals, fresher handling, quality score, and actionable warnings.
 */

const { CATEGORIZED_DICTIONARY } = require('./keywordExtractor');

// Action Verbs List
const ACTION_VERBS = [
  'developed', 'built', 'implemented', 'designed', 'optimized', 'created',
  'deployed', 'improved', 'automated', 'engineered', 'integrated', 'analyzed',
  'managed', 'led', 'architected', 'solved', 'collaborated', 'maintained',
  'refactored', 'configured', 'launched', 'tested', 'orchestrated'
];

/**
 * Detect Contact Information from Resume Text
 * @param {string} text 
 * @returns {Object}
 */
function detectContactInfo(text) {
  const norm = text || '';

  const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
  const phonePattern = /\b(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b|\b(\+?\d{1,3}[-.\s]?)?\d{10}\b/;
  const linkedinPattern = /\blinkedin\.com\/in\/[A-Za-z0-9_-]+\b|\blinkedin\b/i;
  const githubPattern = /\bgithub\.com\/[A-Za-z0-9_-]+\b|\bgithub\b/i;

  const email = emailPattern.test(norm);
  const phone = phonePattern.test(norm);
  const linkedin = linkedinPattern.test(norm);
  const github = githubPattern.test(norm);

  return { email, phone, linkedin, github };
}

/**
 * Detect Resume Sections & Confidence Levels
 * @param {string} text 
 * @param {Object} contactInfo 
 * @returns {Object} Categorized sections analysis
 */
function detectSections(text, contactInfo) {
  const norm = text || '';

  const patterns = {
    // Core
    contactInfo: contactInfo.email || contactInfo.phone || /\b(contact|contact info|personal info)\b/i.test(norm),
    education: /\b(education|academic|qualification|qualifications|degree|university|college|b\.tech|bachelor|master|m\.tech|gpa|cgpa)\b/i.test(norm),
    skills: /\b(skills|technical skills|core competencies|technologies|tools|languages|programming)\b/i.test(norm),

    // Recommended
    summary: /\b(summary|professional summary|profile|objective|career objective|about me)\b/i.test(norm),
    experience: /\b(experience|work experience|professional experience|employment history|work history)\b/i.test(norm),
    projects: /\b(projects|personal projects|key projects|academic projects)\b/i.test(norm),

    // Optional
    certifications: /\b(certifications|certificates|certified|courses|licenses)\b/i.test(norm),
    achievements: /\b(achievements|awards|accomplishments|honors)\b/i.test(norm),
    languages: /\b(languages|language proficiency|spoken languages)\b/i.test(norm)
  };

  // Check if candidate qualifies for Fresher Handling (no formal experience, but has Projects, Education, Skills)
  const isFresher = !patterns.experience && patterns.projects && patterns.education && patterns.skills;

  return {
    core: [
      { name: 'Contact Information', present: patterns.contactInfo, confidence: patterns.contactInfo ? 0.95 : 0.0 },
      { name: 'Education', present: patterns.education, confidence: patterns.education ? 0.95 : 0.0 },
      { name: 'Skills', present: patterns.skills, confidence: patterns.skills ? 0.90 : 0.0 }
    ],
    recommended: [
      { name: 'Professional Summary', present: patterns.summary, confidence: patterns.summary ? 0.85 : 0.0 },
      { name: 'Experience', present: patterns.experience, confidence: patterns.experience ? 0.90 : 0.0, isFresherOptional: isFresher },
      { name: 'Projects', present: patterns.projects, confidence: patterns.projects ? 0.95 : 0.0 }
    ],
    optional: [
      { name: 'Certifications', present: patterns.certifications, confidence: patterns.certifications ? 0.80 : 0.0 },
      { name: 'Achievements', present: patterns.achievements, confidence: patterns.achievements ? 0.80 : 0.0 },
      { name: 'Languages', present: patterns.languages, confidence: patterns.languages ? 0.75 : 0.0 }
    ],
    isFresher
  };
}

/**
 * Analyze Resume Content Quality Signals
 * @param {string} text 
 * @returns {Object} Content metrics & signals
 */
function analyzeContentSignals(text) {
  const norm = text || '';
  const cleanWords = norm.trim().split(/\s+/).filter(w => w.length > 0);
  const wordCount = cleanWords.length;
  const characterCount = norm.length;

  let estimatedLengthCategory = 'Concise';
  if (wordCount < 150) {
    estimatedLengthCategory = 'Too Short';
  } else if (wordCount <= 450) {
    estimatedLengthCategory = 'Concise';
  } else if (wordCount <= 800) {
    estimatedLengthCategory = 'Detailed';
  } else {
    estimatedLengthCategory = 'Very Long';
  }

  // Count unique Action Verbs used
  let actionVerbsCount = 0;
  for (const verb of ACTION_VERBS) {
    const verbRegex = new RegExp(`\\b${verb}\\b`, 'i');
    if (verbRegex.test(norm)) {
      actionVerbsCount++;
    }
  }

  // Count Quantifiable Achievement Metrics (numbers, %, multiplier, 500+, 2x, etc.)
  const metricPatterns = [
    /\b\d+%\b/g,
    /\b\d+\+\b/g,
    /\b\d+x\b/gi,
    /\b\d{2,}\s+(users|clients|customers|requests|downloads|pages|repos|projects|students|team members|hours|days|weeks|months|percent|ms)\b/gi
  ];
  let quantifiableMetricsCount = 0;
  for (const pattern of metricPatterns) {
    const matches = norm.match(pattern);
    if (matches) {
      quantifiableMetricsCount += matches.length;
    }
  }

  // Count Technical Skills from Dictionary
  let technicalSkillsCount = 0;
  for (const entry of CATEGORIZED_DICTIONARY) {
    if (entry.patterns.some(p => p.test(norm))) {
      technicalSkillsCount++;
    }
  }

  return {
    wordCount,
    characterCount,
    estimatedLengthCategory,
    actionVerbsCount,
    quantifiableMetricsCount,
    technicalSkillsCount
  };
}

/**
 * Generate Contextual Warnings
 * @param {Object} contact 
 * @param {Object} sections 
 * @param {Object} content 
 * @returns {Array<string>} Actionable warnings
 */
function generateWarnings(contact, sections, content) {
  const warnings = [];

  // Contact Warnings
  if (!contact.email) warnings.push('Email address not detected in contact details.');
  if (!contact.phone) warnings.push('Phone number not detected in contact details.');
  if (!contact.linkedin) warnings.push('LinkedIn profile link not detected.');
  if (!contact.github) warnings.push('GitHub profile link not detected.');

  // Section Warnings
  const summarySection = sections.recommended.find(s => s.name === 'Professional Summary');
  if (summarySection && !summarySection.present) {
    warnings.push('Consider adding a concise Professional Summary at the top of your resume.');
  }

  const projectsSection = sections.recommended.find(s => s.name === 'Projects');
  if (projectsSection && !projectsSection.present) {
    warnings.push('Projects section not detected. Key projects help showcase practical technical skills.');
  }

  const expSection = sections.recommended.find(s => s.name === 'Experience');
  if (expSection && !expSection.present && !sections.isFresher) {
    warnings.push('Work experience section not detected.');
  }

  // Content Quality Warnings
  if (content.wordCount < 150) {
    warnings.push('Extracted resume text appears unusually short (fewer than 150 words).');
  }

  if (content.actionVerbsCount < 3) {
    warnings.push('Consider using strong action verbs (e.g., developed, built, engineered, optimized) to describe your work.');
  }

  if (content.quantifiableMetricsCount < 2) {
    warnings.push('Consider adding measurable results (e.g., percentages, user counts, performance gains) to your experiences or projects.');
  }

  return warnings;
}

/**
 * Calculate Deterministic Resume Quality Score out of 100
 * @param {Object} contact 
 * @param {Object} sections 
 * @param {Object} content 
 * @returns {Object} Score & Interpretation
 */
function calculateQualityScore(contact, sections, content) {
  let score = 0;

  // 1. Core Sections (30%)
  const corePresent = sections.core.filter(s => s.present).length;
  score += Math.round((corePresent / sections.core.length) * 30);

  // 2. Recommended Sections (25%) with Fresher Handling
  if (sections.isFresher) {
    // For freshers, Projects & Summary carry 25% weight equally without penalizing missing formal experience
    const summaryPresent = sections.recommended.find(s => s.name === 'Professional Summary')?.present ? 12.5 : 0;
    const projectsPresent = sections.recommended.find(s => s.name === 'Projects')?.present ? 12.5 : 0;
    score += Math.round(summaryPresent + projectsPresent);
  } else {
    const recPresent = sections.recommended.filter(s => s.present).length;
    score += Math.round((recPresent / sections.recommended.length) * 25);
  }

  // 3. Contact Information Completeness (15%)
  let contactScore = 0;
  if (contact.email) contactScore += 5;
  if (contact.phone) contactScore += 5;
  if (contact.linkedin) contactScore += 3;
  if (contact.github) contactScore += 2;
  score += contactScore;

  // 4. Technical Skills Content (10%)
  const techScore = Math.min(10, Math.round((content.technicalSkillsCount / 5) * 10));
  score += techScore;

  // 5. Action Verbs Usage (10%)
  const verbScore = Math.min(10, Math.round((content.actionVerbsCount / 5) * 10));
  score += verbScore;

  // 6. Quantifiable Achievements (10%)
  const metricScore = Math.min(10, Math.round((content.quantifiableMetricsCount / 3) * 10));
  score += metricScore;

  const finalScore = Math.min(100, Math.max(0, score));

  // Interpretation Rules
  let interpretation = 'Needs Attention';
  if (finalScore >= 80) {
    interpretation = 'Strong Resume';
  } else if (finalScore >= 65) {
    interpretation = 'Good Resume';
  } else if (finalScore >= 50) {
    interpretation = 'Needs Improvement';
  }

  return {
    resumeQualityScore: finalScore,
    interpretation
  };
}

/**
 * Analyze Resume Quality Independently of Job Description
 * @param {string} resumeText 
 * @returns {Object} Structured analysis result
 */
function analyzeResumeQuality(resumeText) {
  const text = (resumeText || '').trim();

  const contactAnalysis = detectContactInfo(text);
  const sectionAnalysis = detectSections(text, contactAnalysis);
  const contentAnalysis = analyzeContentSignals(text);
  const warnings = generateWarnings(contactAnalysis, sectionAnalysis, contentAnalysis);
  const scoreResult = calculateQualityScore(contactAnalysis, sectionAnalysis, contentAnalysis);

  return {
    success: true,
    resumeQualityScore: scoreResult.resumeQualityScore,
    interpretation: scoreResult.interpretation,
    sectionAnalysis: {
      core: sectionAnalysis.core,
      recommended: sectionAnalysis.recommended,
      optional: sectionAnalysis.optional,
      isFresher: sectionAnalysis.isFresher
    },
    contactAnalysis,
    contentAnalysis,
    warnings
  };
}

module.exports = {
  analyzeResumeQuality,
  detectContactInfo,
  detectSections,
  analyzeContentSignals,
  calculateQualityScore,
  generateWarnings
};
