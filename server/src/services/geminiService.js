const { GoogleGenAI } = require('@google/genai');

/**
 * Generate Resume Improvement Suggestions using Google Gemini LLM
 * 
 * @param {Object} params
 * @param {string} params.resumeText
 * @param {string} params.jobDescription
 * @param {number} [params.atsScore]
 * @param {number} [params.resumeQualityScore]
 * @param {Array<string>} [params.missingKeywords]
 * @returns {Promise<Object>}
 */
async function generateResumeSuggestions({
  resumeText,
  jobDescription,
  atsScore = 0,
  resumeQualityScore = 0,
  missingKeywords = []
}) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '' || apiKey.trim() === 'your_api_key_here') {
    return {
      success: false,
      errorType: 'MISSING_API_KEY',
      message: 'Gemini API key is not configured on the server. Please set GEMINI_API_KEY in server/.env.'
    };
  }

  // 1. Input Truncation Protection
  const maxResumeLen = 4000;
  const maxJdLen = 3000;

  const safeResume = (resumeText || '').substring(0, maxResumeLen).trim();
  const safeJd = (jobDescription || '').substring(0, maxJdLen).trim();
  const safeMissingKw = (Array.isArray(missingKeywords) ? missingKeywords.slice(0, 10) : []).join(', ');

  // 2. Structured Anti-Hallucination System Prompt
  const prompt = `
You are a senior technical recruiter and professional resume reviewer. Your task is to provide constructive, job-tailored resume improvement suggestions.

CRITICAL ANTI-HALLUCINATION & INTEGRITY RULES:
1. DO NOT fabricate or invent employers, job titles, project descriptions, certifications, metrics, numbers, percentages, or technologies that are NOT present in the candidate's resume text.
2. For missing skills/keywords, recommend them strictly using cautious phrasing such as: "Consider highlighting/adding this if you have relevant hands-on experience."
3. DO NOT state "You have experience with X" unless X is explicitly present in the candidate's resume.
4. For bullet point improvements, refine the clarity, grammar, and action-verb strength of EXISTING resume accomplishments only. If suggesting metric inclusion, use placeholders such as "[add measurable result if available]".
5. Provide concise, realistic, high-impact suggestions.

RESUME CONTENT:
"""
${safeResume}
"""

TARGET JOB DESCRIPTION:
"""
${safeJd}
"""

DETERMINISTIC ANALYSIS METRICS:
- ATS Compatibility Score: ${atsScore} / 100
- Independent Resume Quality Score: ${resumeQualityScore} / 100
- Missing Job Description Keywords: ${safeMissingKw || 'None identified'}

Return ONLY a valid, single JSON object (with no markdown fences or pre-ambles) matching this exact schema:

{
  "overallAssessment": "A concise 2-3 sentence overall assessment of resume alignment.",
  "summarySuggestion": "An improved 2-3 sentence professional summary tailored to the job requirements.",
  "keywordSuggestions": [
    {
      "keyword": "Keyword Name",
      "reason": "Why this keyword is relevant from the job description.",
      "safeToAdd": true
    }
  ],
  "bulletImprovements": [
    {
      "original": "Exact or close sentence from resume",
      "improved": "Enhanced version with stronger action verbs and clarity",
      "reason": "Why this improvement strengthens the bullet point"
    }
  ],
  "sectionSuggestions": [
    {
      "section": "Section Name (e.g. Projects or Skills)",
      "suggestion": "Specific structural or clarity recommendation"
    }
  ],
  "topRecommendations": [
    "Top recommendation 1",
    "Top recommendation 2",
    "Top recommendation 3",
    "Top recommendation 4",
    "Top recommendation 5"
  ]
}

Strict Limits:
- keywordSuggestions: maximum 8 items
- bulletImprovements: maximum 3 items
- sectionSuggestions: maximum 5 items
- topRecommendations: maximum 5 items
`;

  try {
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    
    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    });

    const responseText = response.text || '';
    if (!responseText) {
      throw new Error('Gemini API returned an empty response.');
    }

    let parsed;
    try {
      // Remove any unintended backticks
      const cleanJsonStr = responseText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      parsed = JSON.parse(cleanJsonStr);
    } catch (parseErr) {
      throw new Error('Failed to parse Gemini response as valid JSON: ' + parseErr.message);
    }

    // Apply Output Field Limits & Defaults
    const structuredSuggestions = {
      overallAssessment: parsed.overallAssessment || 'Your resume shows good alignment with key skills.',
      summarySuggestion: parsed.summarySuggestion || '',
      keywordSuggestions: (Array.isArray(parsed.keywordSuggestions) ? parsed.keywordSuggestions.slice(0, 8) : []).map(k => ({
        keyword: String(k.keyword || ''),
        reason: String(k.reason || ''),
        safeToAdd: Boolean(k.safeToAdd)
      })),
      bulletImprovements: (Array.isArray(parsed.bulletImprovements) ? parsed.bulletImprovements.slice(0, 3) : []).map(b => ({
        original: String(b.original || ''),
        improved: String(b.improved || ''),
        reason: String(b.reason || '')
      })),
      sectionSuggestions: (Array.isArray(parsed.sectionSuggestions) ? parsed.sectionSuggestions.slice(0, 5) : []).map(s => ({
        section: String(s.section || ''),
        suggestion: String(s.suggestion || '')
      })),
      topRecommendations: (Array.isArray(parsed.topRecommendations) ? parsed.topRecommendations.slice(0, 5) : []).map(r => String(r))
    };

    return {
      success: true,
      suggestions: structuredSuggestions
    };

  } catch (error) {
    // Privacy protection: log generic error category without leaking sensitive text or API keys
    console.error('Gemini Service Error:', error.message || error);

    return {
      success: false,
      errorType: 'API_ERROR',
      message: 'AI suggestions are temporarily unavailable.'
    };
  }
}

module.exports = {
  generateResumeSuggestions
};
