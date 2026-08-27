const { analyzeAtsMatch, SKILL_DICTIONARY } = require('./keywordExtractor');

/**
 * Standard Resume Section Detection Patterns
 */
const SECTION_PATTERNS = [
  { name: 'Summary / Objective', pattern: /\b(summary|objective|profile|about me|about)\b/i },
  { name: 'Education', pattern: /\b(education|academic|qualification|qualifications|degree|university|college|b\.tech|bachelor|master|m\.tech|gpa|cgpa)\b/i },
  { name: 'Skills', pattern: /\b(skills|technical skills|core competencies|technologies|tools|languages|programming)\b/i },
  { name: 'Experience', pattern: /\b(experience|work experience|employment|history|work history|professional experience|internship|internships)\b/i },
  { name: 'Projects', pattern: /\b(projects|key projects|personal projects|academic projects)\b/i },
  { name: 'Certifications', pattern: /\b(certifications|certificate|certified|courses|training|licenses)\b/i },
  { name: 'Achievements', pattern: /\b(achievements|awards|honors|accomplishments|activities|extracurricular|volunteer|leadership)\b/i }
];

/**
 * Experience Action Verbs
 */
const EXPERIENCE_VERBS = [
  /\bdeveloped\b/i, /\bbuilt\b/i, /\bdesigned\b/i, /\bmanaged\b/i, /\bled\b/i,
  /\bcreated\b/i, /\bimplemented\b/i, /\bengineered\b/i, /\bcollaborated\b/i,
  /\bworked\b/i, /\bmaintained\b/i, /\boptimized\b/i, /\bdeployed\b/i, /\btested\b/i,
  /\banalyzed\b/i, /\bsolved\b/i, /\barchitected\b/i, /\bintegrated\b/i
];

/**
 * Calculate Comprehensive ATS Score out of 100
 * @param {string} resumeText 
 * @param {string} jobDescription 
 * @returns {Object} Comprehensive ATS evaluation result
 */
function calculateAtsScore(resumeText, jobDescription) {
  const normResume = (resumeText || '').trim();
  const normJd = (jobDescription || '').trim();

  // 1. Keyword Match (Weight: 35%)
  const keywordAnalysis = analyzeAtsMatch(normResume, normJd);
  const keywordMatch = keywordAnalysis.matchPercentage;

  // 2. Technical Skills Score (Weight: 25%)
  const jdTechSkills = [];
  for (const skill of SKILL_DICTIONARY) {
    if (skill.patterns.some(p => p.test(normJd))) {
      jdTechSkills.push(skill);
    }
  }

  let technicalSkills = 0;
  if (jdTechSkills.length > 0) {
    let matchedTechCount = 0;
    for (const skill of jdTechSkills) {
      if (skill.patterns.some(p => p.test(normResume))) {
        matchedTechCount++;
      }
    }
    technicalSkills = Math.round((matchedTechCount / jdTechSkills.length) * 100);
  } else {
    // Fallback to general keyword match score if JD specifies no standard dictionary tech skills
    technicalSkills = keywordMatch;
  }

  // 3. Resume Section Score (Weight: 15%)
  let detectedSectionsCount = 0;
  for (const section of SECTION_PATTERNS) {
    if (section.pattern.test(normResume)) {
      detectedSectionsCount++;
    }
  }
  // Standard resume targets ~5 key sections (e.g. Education, Skills, Experience, Projects/Summary, Certifications)
  const sectionScore = Math.min(100, Math.round((detectedSectionsCount / 5) * 100));

  // 4. Experience Relevance Score (Weight: 15%)
  let verbCount = 0;
  for (const verbPattern of EXPERIENCE_VERBS) {
    if (verbPattern.test(normResume)) {
      verbCount++;
    }
  }
  const verbScore = Math.min(50, verbCount * 10); // max 50 points from action verbs

  // Check role title / experience terms alignment between JD and Resume
  const roleTerms = [/\bdeveloper\b/i, /\bengineer\b/i, /\banalyst\b/i, /\barchitect\b/i, /\bspecialist\b/i, /\bintern\b/i, /\bmanager\b/i, /\blead\b/i, /\bconsultant\b/i];
  let matchedRoleTerms = 0;
  let jdRoleTermsCount = 0;
  for (const termPattern of roleTerms) {
    if (termPattern.test(normJd)) {
      jdRoleTermsCount++;
      if (termPattern.test(normResume)) {
        matchedRoleTerms++;
      }
    }
  }
  let roleScore = 50;
  if (jdRoleTermsCount > 0) {
    roleScore = Math.round((matchedRoleTerms / jdRoleTermsCount) * 50);
  } else if (/\bexperience\b/i.test(normResume)) {
    roleScore = 40;
  }

  const experienceRelevance = Math.min(100, verbScore + roleScore);

  // 5. Education Relevance Score (Weight: 10%)
  const degreePattern = /\b(bachelor|b\.tech|b\.e|b\.s|master|m\.tech|m\.s|phd|diploma|degree)\b/i;
  const fieldPattern = /\b(computer science|information technology|engineering|data science|software|mathematics|science|cs|it)\b/i;
  const generalEduPattern = /\b(university|college|institute|school|education|gpa|cgpa)\b/i;

  let eduScore = 0;
  const hasDegree = degreePattern.test(normResume);
  const hasField = fieldPattern.test(normResume);
  const hasGeneralEdu = generalEduPattern.test(normResume);

  if (hasDegree) eduScore += 50;
  if (hasField) eduScore += 50;
  if (!hasDegree && !hasField && hasGeneralEdu) eduScore = 60;

  const educationRelevance = Math.min(100, eduScore);

  // Final ATS Weighted Score Calculation
  const rawScore = (
    keywordMatch * 0.35 +
    technicalSkills * 0.25 +
    sectionScore * 0.15 +
    experienceRelevance * 0.15 +
    educationRelevance * 0.10
  );

  const atsScore = Math.round(rawScore);

  // Score Interpretation
  let interpretation = 'Low Match';
  if (atsScore >= 80) {
    interpretation = 'Excellent Match';
  } else if (atsScore >= 65) {
    interpretation = 'Good Match';
  } else if (atsScore >= 50) {
    interpretation = 'Needs Improvement';
  }

  return {
    success: true,
    atsScore,
    interpretation,
    keywordAnalysis: keywordAnalysis.keywordAnalysis,
    breakdown: {
      keywordMatch,
      technicalSkills,
      sectionScore,
      experienceRelevance,
      educationRelevance
    },
    matchedKeywords: keywordAnalysis.matchedKeywords,
    missingKeywords: keywordAnalysis.missingKeywords,
    totalKeywords: keywordAnalysis.totalKeywords
  };
}

module.exports = {
  calculateAtsScore
};
