import React, { useState } from 'react';

export default function AiSuggestions({ loading, suggestionsResult, error, onRetry }) {
  const [copied, setCopied] = useState(false);

  if (loading) {
    return (
      <div className="card ai-card ai-loading-card">
        <div className="ai-loading-content">
          <div className="spinner spinner-blue"></div>
          <div className="loading-text">
            <h3>Generating personalized AI suggestions...</h3>
            <p>Analyzing your resume against job requirements using Google Gemini LLM.</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || (suggestionsResult && !suggestionsResult.success)) {
    const errorMsg = error || (suggestionsResult && suggestionsResult.message) || 'AI suggestions are temporarily unavailable.';
    return (
      <div className="card ai-card border-warning">
        <div className="card-header-simple">
          <h3>AI Resume Suggestions</h3>
          <span className="card-hint">Gemini LLM</span>
        </div>
        <div className="ai-error-box">
          <p className="alert-warning-text">
            {errorMsg}
          </p>
          {onRetry && (
            <button onClick={onRetry} className="btn btn-secondary btn-sm mt-3">
              Try Again
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!suggestionsResult || !suggestionsResult.suggestions) return null;

  const {
    overallAssessment,
    summarySuggestion,
    keywordSuggestions,
    bulletImprovements,
    sectionSuggestions,
    topRecommendations
  } = suggestionsResult.suggestions;

  const handleCopySummary = () => {
    if (summarySuggestion) {
      navigator.clipboard.writeText(summarySuggestion);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="card ai-card">
      <div className="score-header">
        <div className="header-badge-row">
          <span className="card-subtitle">Google Gemini LLM</span>
          <span className="ai-tag-badge">AI Assistant</span>
        </div>
        <h2>AI Resume Suggestions</h2>
        <p className="ai-subheading">Personalized recommendations based on your resume and target job.</p>
      </div>

      {/* 1. Overall Assessment */}
      {overallAssessment && (
        <div className="ai-block">
          <h4 className="ai-block-title">Overall Assessment</h4>
          <p className="ai-assessment-text">{overallAssessment}</p>
        </div>
      )}

      {/* 2. Suggested Professional Summary */}
      {summarySuggestion && (
        <div className="ai-block mt-4">
          <div className="block-header-row">
            <h4 className="ai-block-title">Suggested Professional Summary</h4>
            <button onClick={handleCopySummary} className="btn-copy">
              {copied ? '✓ Copied' : 'Copy Summary'}
            </button>
          </div>
          <div className="summary-suggestion-box">
            <p>&quot;{summarySuggestion}&quot;</p>
          </div>
        </div>
      )}

      {/* 3. Keyword Suggestions */}
      {keywordSuggestions && keywordSuggestions.length > 0 && (
        <div className="ai-block mt-4">
          <h4 className="ai-block-title">Targeted Skill &amp; Keyword Advice</h4>
          <div className="ai-keywords-list">
            {keywordSuggestions.map((item, index) => (
              <div key={index} className="ai-keyword-row">
                <div className="kw-badge-col">
                  <span className="pill pill-primary">
                    {item.keyword}
                  </span>
                </div>
                <div className="kw-reason-col">
                  <p>{item.reason}</p>
                  {item.safeToAdd && (
                    <span className="safe-caveat">
                      • Consider highlighting/adding if you have relevant hands-on experience.
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Bullet Point Improvements */}
      {bulletImprovements && bulletImprovements.length > 0 && (
        <div className="ai-block mt-4">
          <h4 className="ai-block-title">Bullet Point Enhancements</h4>
          <div className="bullet-improvements-list">
            {bulletImprovements.map((item, index) => (
              <div key={index} className="bullet-card">
                <div className="bullet-row original">
                  <span className="bullet-label">Current</span>
                  <p>&quot;{item.original}&quot;</p>
                </div>
                <div className="bullet-arrow">↓</div>
                <div className="bullet-row improved">
                  <span className="bullet-label">Suggested</span>
                  <p>&quot;{item.improved}&quot;</p>
                </div>
                {item.reason && (
                  <div className="bullet-reason">
                    <small>💡 Rationale: {item.reason}</small>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Section Suggestions */}
      {sectionSuggestions && sectionSuggestions.length > 0 && (
        <div className="ai-block mt-4">
          <h4 className="ai-block-title">Section Recommendations</h4>
          <div className="section-sug-list">
            {sectionSuggestions.map((sec, idx) => (
              <div key={idx} className="sec-sug-item">
                <strong className="sec-name">{sec.section}:</strong>
                <span>{sec.suggestion}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Top Recommendations */}
      {topRecommendations && topRecommendations.length > 0 && (
        <div className="ai-block mt-4">
          <h4 className="ai-block-title">Top 5 Actionable Recommendations</h4>
          <ol className="top-recs-list">
            {topRecommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
