import React from 'react';

export default function KeywordAnalysis({ keywordAnalysis, matchedKeywords, missingKeywords }) {
  if (!keywordAnalysis && (!matchedKeywords || matchedKeywords.length === 0) && (!missingKeywords || missingKeywords.length === 0)) {
    return null;
  }

  return (
    <div className="card keyword-card">
      <div className="card-header-simple">
        <h3>Skill &amp; Keyword Analysis</h3>
        <span className="card-hint">Categorized Match Status</span>
      </div>

      {keywordAnalysis ? (
        <div className="categories-stack">
          {/* Stacks */}
          {keywordAnalysis.stacks && Object.keys(keywordAnalysis.stacks).length > 0 && (
            <div className="category-group">
              <h4 className="category-title">Stacks</h4>
              <div className="stacks-grid">
                {Object.values(keywordAnalysis.stacks).map((stack, idx) => (
                  <div key={idx} className={`stack-box stack-${stack.status}`}>
                    <div className="stack-title-row">
                      {stack.status === 'matched' && <span className="pill pill-success">✓ {stack.name}</span>}
                      {stack.status === 'partial' && <span className="pill pill-warning">◐ {stack.name} — Partial</span>}
                      {stack.status === 'missing' && <span className="pill pill-error">✗ {stack.name}</span>}
                    </div>

                    <div className="stack-details">
                      {stack.status === 'matched' && (
                        <p className="comp-inline">{stack.matchedComponents.join(' • ')}</p>
                      )}
                      {stack.status === 'partial' && (
                        <div className="comp-pills">
                          {stack.matchedComponents.map((c, i) => (
                            <span key={i} className="pill pill-success sm">✓ {c}</span>
                          ))}
                          {stack.missingComponents.map((c, i) => (
                            <span key={i} className="pill pill-error sm">✗ {c}</span>
                          ))}
                        </div>
                      )}
                      {stack.status === 'missing' && (
                        <p className="comp-inline muted">{stack.missingComponents.join(' • ')}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Technical Skills */}
          {keywordAnalysis.technicalSkills && (
            <div className="category-group">
              <h4 className="category-title">Technical Skills</h4>
              <div className="pills-grid">
                {keywordAnalysis.technicalSkills.matched.map((kw, i) => (
                  <span key={`tech-m-${i}`} className="pill pill-success">✓ {kw}</span>
                ))}
                {keywordAnalysis.technicalSkills.missing.map((kw, i) => (
                  <span key={`tech-x-${i}`} className="pill pill-error">✗ {kw}</span>
                ))}
                {keywordAnalysis.technicalSkills.matched.length === 0 &&
                 keywordAnalysis.technicalSkills.missing.length === 0 && (
                  <p className="empty-text">No technical skills detected in job description.</p>
                )}
              </div>
            </div>
          )}

          {/* Computer Science */}
          {keywordAnalysis.computerScience && (
            <div className="category-group">
              <h4 className="category-title">Computer Science</h4>
              <div className="pills-grid">
                {keywordAnalysis.computerScience.matched.map((kw, i) => (
                  <span key={`cs-m-${i}`} className="pill pill-success">✓ {kw}</span>
                ))}
                {keywordAnalysis.computerScience.missing.map((kw, i) => (
                  <span key={`cs-x-${i}`} className="pill pill-error">✗ {kw}</span>
                ))}
                {keywordAnalysis.computerScience.matched.length === 0 &&
                 keywordAnalysis.computerScience.missing.length === 0 && (
                  <p className="empty-text">No computer science concepts detected in job description.</p>
                )}
              </div>
            </div>
          )}

          {/* Tools & Platforms */}
          {keywordAnalysis.tools && (
            <div className="category-group">
              <h4 className="category-title">Tools &amp; Platforms</h4>
              <div className="pills-grid">
                {keywordAnalysis.tools.matched.map((kw, i) => (
                  <span key={`tool-m-${i}`} className="pill pill-success">✓ {kw}</span>
                ))}
                {keywordAnalysis.tools.missing.map((kw, i) => (
                  <span key={`tool-x-${i}`} className="pill pill-error">✗ {kw}</span>
                ))}
                {keywordAnalysis.tools.matched.length === 0 &&
                 keywordAnalysis.tools.missing.length === 0 && (
                  <p className="empty-text">No tools or platforms detected in job description.</p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Legacy fallback */
        <div className="categories-stack">
          {matchedKeywords && matchedKeywords.length > 0 && (
            <div className="category-group">
              <h4 className="category-title">Matched Keywords</h4>
              <div className="pills-grid">
                {matchedKeywords.map((kw, i) => (
                  <span key={i} className="pill pill-success">✓ {kw}</span>
                ))}
              </div>
            </div>
          )}
          {missingKeywords && missingKeywords.length > 0 && (
            <div className="category-group">
              <h4 className="category-title">Missing Keywords</h4>
              <div className="pills-grid">
                {missingKeywords.map((kw, i) => (
                  <span key={i} className="pill pill-error">✗ {kw}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
