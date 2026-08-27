/**
 * Keyword & Skill Extraction Utility for ATS Score Checker
 * Handles categorized extraction, alias normalization, stop-word filtering,
 * false-positive prevention, and component-aware stack matching (MERN, MEAN).
 */

// 1. Centralized Categorized Skill Dictionary with Canonical Names & Regex Patterns
const CATEGORIZED_DICTIONARY = [
  // --- Technical Skills ---
  { canonical: 'Java', category: 'technicalSkills', patterns: [/\bjava\b/i] },
  { canonical: 'JavaScript', category: 'technicalSkills', patterns: [/\bjavascript\b/i, /\bjs\b/i] },
  { canonical: 'TypeScript', category: 'technicalSkills', patterns: [/\btypescript\b/i, /\bts\b/i] },
  { canonical: 'Python', category: 'technicalSkills', patterns: [/\bpython\b/i] },
  { canonical: 'C++', category: 'technicalSkills', patterns: [/\bc\+\+\b/i, /\bcpp\b/i] },
  { canonical: 'C#', category: 'technicalSkills', patterns: [/\bc#\b/i, /\bcsharp\b/i] },
  { canonical: 'React', category: 'technicalSkills', patterns: [/\breact\.js\b/i, /\breactjs\b/i, /\breact\b/i] },
  { canonical: 'Next.js', category: 'technicalSkills', patterns: [/\bnext\.js\b/i, /\bnextjs\b/i] },
  { canonical: 'Angular', category: 'technicalSkills', patterns: [/\bangular\.js\b/i, /\bangularjs\b/i, /\bangular\b/i] },
  { canonical: 'Vue.js', category: 'technicalSkills', patterns: [/\bvue\.js\b/i, /\bvuejs\b/i, /\bvue\b/i] },
  { canonical: 'Node.js', category: 'technicalSkills', patterns: [/\bnode\.js\b/i, /\bnodejs\b/i, /\bnode\b/i] },
  { canonical: 'Express', category: 'technicalSkills', patterns: [/\bexpress\.js\b/i, /\bexpressjs\b/i, /\bexpress\b/i] },
  { canonical: 'MongoDB', category: 'technicalSkills', patterns: [/\bmongodb\b/i, /\bmongo\b/i] },
  { canonical: 'MySQL', category: 'technicalSkills', patterns: [/\bmysql\b/i] },
  { canonical: 'PostgreSQL', category: 'technicalSkills', patterns: [/\bpostgresql\b/i, /\bpostgres\b/i] },
  { canonical: 'SQL', category: 'technicalSkills', patterns: [/\bsql\b/i] },
  { canonical: 'HTML', category: 'technicalSkills', patterns: [/\bhtml\b/i, /\bhtml5\b/i] },
  { canonical: 'CSS', category: 'technicalSkills', patterns: [/\bcss\b/i, /\bcss3\b/i] },
  { canonical: 'REST API', category: 'technicalSkills', patterns: [/\brestful apis\b/i, /\brestful api\b/i, /\brest apis\b/i, /\brest api\b/i] },
  { canonical: 'GraphQL', category: 'technicalSkills', patterns: [/\bgraphql\b/i] },
  { canonical: 'Spring Boot', category: 'technicalSkills', patterns: [/\bspring boot\b/i, /\bspringboot\b/i] },
  { canonical: 'MERN', category: 'technicalSkills', patterns: [/\bmern stack\b/i, /\bmern\b/i] },
  { canonical: 'MEAN', category: 'technicalSkills', patterns: [/\bmean stack\b/i, /\bmean\b/i] },
  { canonical: 'Firebase', category: 'technicalSkills', patterns: [/\bfirebase\b/i] },
  { canonical: 'Redis', category: 'technicalSkills', patterns: [/\bredis\b/i] },

  // --- Computer Science ---
  { canonical: 'DSA', category: 'computerScience', patterns: [/\bdsa\b/i, /\bdata structures\b/i, /\balgorithms\b/i] },
  { canonical: 'OOP', category: 'computerScience', patterns: [/\boop\b/i, /\bobject oriented programming\b/i, /\bobject-oriented programming\b/i] },
  { canonical: 'DBMS', category: 'computerScience', patterns: [/\bdbms\b/i, /\bdatabase management system\b/i, /\bdatabase management\b/i] },
  { canonical: 'Operating Systems', category: 'computerScience', patterns: [/\boperating systems\b/i, /\boperating system\b/i] },
  { canonical: 'Computer Networks', category: 'computerScience', patterns: [/\bcomputer networks\b/i, /\bnetworking\b/i] },
  { canonical: 'Machine Learning', category: 'computerScience', patterns: [/\bmachine learning\b/i, /\bml\b/i] },
  { canonical: 'Deep Learning', category: 'computerScience', patterns: [/\bdeep learning\b/i, /\bdl\b/i] },
  { canonical: 'NLP', category: 'computerScience', patterns: [/\bnlp\b/i, /\bnatural language processing\b/i] },
  { canonical: 'LLM', category: 'computerScience', patterns: [/\bllms\b/i, /\bllm\b/i, /\blarge language models?\b/i] },
  { canonical: 'Generative AI', category: 'computerScience', patterns: [/\bgenerative ai\b/i, /\bgenai\b/i, /\bgen ai\b/i] },

  // --- Tools & Platforms ---
  { canonical: 'Git', category: 'tools', patterns: [/\bgit\b/i] },
  { canonical: 'GitHub', category: 'tools', patterns: [/\bgithub\b/i] },
  { canonical: 'Docker', category: 'tools', patterns: [/\bdocker\b/i] },
  { canonical: 'AWS', category: 'tools', patterns: [/\baws\b/i, /\bamazon web services\b/i] },
  { canonical: 'Azure', category: 'tools', patterns: [/\bazure\b/i] },
  { canonical: 'Kubernetes', category: 'tools', patterns: [/\bkubernetes\b/i, /\bk8s\b/i] },
  { canonical: 'Postman', category: 'tools', patterns: [/\bpostman\b/i] },
  { canonical: 'VS Code', category: 'tools', patterns: [/\bvs code\b/i, /\bvscode\b/i, /\bvisual studio code\b/i] }
];

// 2. Composite Technology Stack Definitions & Rules
const STACK_DEFINITIONS = {
  'MERN': {
    canonical: 'MERN',
    components: ['MongoDB', 'Express', 'React', 'Node.js'],
    patterns: [/\bmern stack\b/i, /\bmern\b/i]
  },
  'MEAN': {
    canonical: 'MEAN',
    components: ['MongoDB', 'Express', 'Angular', 'Node.js'],
    patterns: [/\bmean stack\b/i, /\bmean\b/i]
  }
};

// Flat Dictionary for backward compatibility export
const SKILL_DICTIONARY = CATEGORIZED_DICTIONARY.map(entry => ({
  canonical: entry.canonical,
  patterns: entry.patterns
}));

// 3. Stop-Words and Generic Words Set
const STOP_WORDS = new Set([
  'the', 'and', 'or', 'is', 'are', 'to', 'of', 'in', 'for', 'with', 'a', 'an', 'on', 'as', 'at', 'by',
  'from', 'that', 'this', 'be', 'have', 'has', 'had', 'will', 'your', 'our', 'you', 'we', 'if', 'not',
  'can', 'all', 'any', 'should', 'would', 'could', 'must', 'their', 'they', 'them', 'these', 'those',
  'which', 'who', 'whom', 'where', 'when', 'why', 'how', 'about', 'above', 'below', 'into', 'through',
  'after', 'before', 'between', 'under', 'over', 'both', 'each', 'few', 'more', 'most', 'other', 'some',
  'such', 'no', 'nor', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'now',
  'good', 'strong', 'skills', 'skill', 'developer', 'development', 'experience', 'experienced',
  'candidate', 'candidates', 'role', 'required', 'requirements', 'responsibilities', 'working',
  'work', 'team', 'teams', 'problem', 'problems', 'solving', 'solution', 'solutions', 'knowledge',
  'ability', 'abilities', 'excellent', 'great', 'looking', 'seeking', 'join', 'modern', 'software',
  'application', 'applications', 'web', 'technology', 'technologies', 'platform', 'platforms',
  'using', 'used', 'build', 'building', 'built', 'design', 'designing', 'develop', 'developed',
  'support', 'manage', 'managed', 'preferred', 'qualifications', 'create', 'stack', 'rest', 'apis',
  'data', 'structures', 'oriented', 'programming', 'system', 'systems', 'object', 'machine',
  'learning', 'large', 'language', 'models', 'natural', 'processing', 'generative', 'artificial',
  'intelligence', 'deep', 'code', 'coding', 'level', 'years', 'month', 'months', 'degree',
  'engineering', 'science', 'computer', 'bachelor', 'master', 'field', 'related', 'plus',
  'nice', 'must', 'have', 'understanding', 'hands', 'proficiency', 'proficient'
]);

/**
 * Extract Categorized Keywords from Job Description
 * @param {string} jdText 
 * @returns {Object} Structured dictionary of detected keywords grouped by category
 */
function extractCategorizedJobKeywords(jdText) {
  if (!jdText || typeof jdText !== 'string') {
    return { technicalSkills: [], computerScience: [], tools: [] };
  }

  const result = {
    technicalSkills: new Set(),
    computerScience: new Set(),
    tools: new Set()
  };

  for (const entry of CATEGORIZED_DICTIONARY) {
    for (const pattern of entry.patterns) {
      if (pattern.test(jdText)) {
        result[entry.category].add(entry.canonical);
        break;
      }
    }
  }

  return {
    technicalSkills: Array.from(result.technicalSkills),
    computerScience: Array.from(result.computerScience),
    tools: Array.from(result.tools)
  };
}

/**
 * Legacy Flat Extraction of Unique Job Keywords
 * @param {string} jdText 
 * @returns {Array<string>} Array of unique canonical keyword names
 */
function extractJobKeywords(jdText) {
  const categorized = extractCategorizedJobKeywords(jdText);
  const allKeywords = [
    ...categorized.technicalSkills,
    ...categorized.computerScience,
    ...categorized.tools
  ];
  return Array.from(new Set(allKeywords));
}

/**
 * Safely check if a keyword matches inside resume text
 * @param {string} canonicalKeyword 
 * @param {string} normalizedResume 
 * @returns {boolean}
 */
function isKeywordMatchedInResume(canonicalKeyword, normalizedResume) {
  if (!normalizedResume) return false;

  const dictEntry = CATEGORIZED_DICTIONARY.find(e => e.canonical === canonicalKeyword);
  if (dictEntry) {
    return dictEntry.patterns.some(pattern => pattern.test(normalizedResume));
  }

  const safePattern = new RegExp(`\\b${canonicalKeyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  return safePattern.test(normalizedResume);
}

/**
 * Component-Aware Technology Stack Evaluator
 * Evaluates whether a stack (MERN / MEAN) is matched explicitly or satisfied through all components.
 * @param {string} stackKey 
 * @param {string} normResume 
 * @returns {Object} Stack evaluation result
 */
function evaluateStackMatching(stackKey, normResume) {
  const stackDef = STACK_DEFINITIONS[stackKey];
  if (!stackDef) return null;

  const explicitMatch = stackDef.patterns.some(p => p.test(normResume));

  const matchedComponents = [];
  const missingComponents = [];

  for (const comp of stackDef.components) {
    if (isKeywordMatchedInResume(comp, normResume)) {
      matchedComponents.push(comp);
    } else {
      missingComponents.push(comp);
    }
  }

  const allComponentsMatched = missingComponents.length === 0;

  let status = 'missing';
  if (explicitMatch || allComponentsMatched) {
    status = 'matched';
  } else if (matchedComponents.length > 0) {
    status = 'partial';
  }

  return {
    name: stackDef.canonical,
    status,
    matchedComponents: status === 'matched' ? [...stackDef.components] : matchedComponents,
    missingComponents: status === 'matched' ? [] : missingComponents
  };
}

/**
 * Analyze ATS Keyword Match between Resume Text and Job Description
 * Evaluates categories, stack components, prevents double counting, and builds final keyword breakdown.
 * @param {string} resumeText 
 * @param {string} jobDescription 
 * @returns {Object} Comprehensive ATS keyword analysis
 */
function analyzeAtsMatch(resumeText, jobDescription) {
  const normResume = (resumeText || '').toLowerCase();
  const categorizedJd = extractCategorizedJobKeywords(jobDescription);

  const matchedSet = new Set();
  const missingSet = new Set();

  const keywordAnalysis = {
    technicalSkills: { total: 0, matched: [], missing: [] },
    computerScience: { total: 0, matched: [], missing: [] },
    tools: { total: 0, matched: [], missing: [] },
    stacks: {}
  };

  // Evaluate Stacks if present in JD
  const detectedStacks = [];
  for (const stackKey of Object.keys(STACK_DEFINITIONS)) {
    const isStackInJd = STACK_DEFINITIONS[stackKey].patterns.some(p => p.test(jobDescription));
    if (isStackInJd) {
      detectedStacks.push(stackKey);
      const stackEval = evaluateStackMatching(stackKey, normResume);
      keywordAnalysis.stacks[stackKey] = stackEval;

      if (stackEval.status === 'matched') {
        matchedSet.add(stackKey);
      } else {
        missingSet.add(stackKey);
      }
    }
  }

  const categories = ['technicalSkills', 'computerScience', 'tools'];

  for (const category of categories) {
    const list = categorizedJd[category] || [];

    for (const keyword of list) {
      // If keyword is a stack name (e.g. MERN), handle via stack evaluation
      if (STACK_DEFINITIONS[keyword]) {
        const stackEval = keywordAnalysis.stacks[keyword];
        if (stackEval) {
          if (stackEval.status === 'matched') {
            if (!keywordAnalysis[category].matched.includes(keyword)) {
              keywordAnalysis[category].matched.push(keyword);
            }
          } else {
            if (!keywordAnalysis[category].missing.includes(keyword)) {
              keywordAnalysis[category].missing.push(keyword);
            }
          }
        }
        continue;
      }

      const matched = isKeywordMatchedInResume(keyword, normResume);
      if (matched) {
        keywordAnalysis[category].matched.push(keyword);
        matchedSet.add(keyword);
      } else {
        keywordAnalysis[category].missing.push(keyword);
        missingSet.add(keyword);
      }
    }

    keywordAnalysis[category].total =
      keywordAnalysis[category].matched.length + keywordAnalysis[category].missing.length;
  }

  const matchedKeywords = Array.from(matchedSet);
  const missingKeywords = Array.from(missingSet);
  const totalKeywords = matchedKeywords.length + missingKeywords.length;

  const matchPercentage = totalKeywords > 0
    ? Math.round((matchedKeywords.length / totalKeywords) * 100)
    : 0;

  return {
    success: true,
    totalKeywords,
    matchedKeywords,
    missingKeywords,
    matchPercentage,
    keywordAnalysis
  };
}

module.exports = {
  extractJobKeywords,
  extractCategorizedJobKeywords,
  evaluateStackMatching,
  analyzeAtsMatch,
  SKILL_DICTIONARY,
  CATEGORIZED_DICTIONARY,
  STACK_DEFINITIONS,
  STOP_WORDS
};
