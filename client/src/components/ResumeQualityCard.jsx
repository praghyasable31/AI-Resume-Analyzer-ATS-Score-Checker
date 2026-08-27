import React from 'react';

export default function ResumeQualityCard({ qualityResult, error }) {
  if (error) {
    return (
      <div className="card quality-card border-error">
        <div className="card-header-simple">
          <h3>Resume Quality Analysis</h3>
        </div>
        <p className="alert-warning-text">Resume quality analysis could not be completed ({error}). Your ATS score remains fully valid above.</p>
      </div>
    );
  }

  if (!qualityResult) return null;

  const score = qualityResult.resumeQualityScore || 0;
  const interp = qualityResult.interpretation || 'Quality Check';

  const getBadgeClass = (str) => {
    switch (str) {
      case 'Strong Resume': return 'badge-success';
      case 'Good Resume': return 'badge-primary';
      case 'Needs Improvement': return 'badge-warning';
      case 'Needs Attention': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  const contact = qualityResult.contactAnalysis || {};
  const content = qualityResult.contentAnalysis || {};
  const sections = qualityResult.sectionAnalysis || { core: [], recommended: [], optional: [] };
  const warnings = qualityResult.warnings || [];

  return (
    <div className="card quality-card">
      <div className="score-header">
        <span className="card-subtitle">Independent Resume Structure</span>
        <h2>Resume Quality Analysis</h2>
      </div>

      <div className="score-display">
        <div className="score-ring quality-ring">
          <span className="score-value">{score}</span>
          <span className="score-max">/ 100</span>
        </div>

        <div className="score-details">
          <div className={`badge ${getBadgeClass(interp)}`}>
            {interp}
          </div>
          <p className="score-explanation">
            Evaluates section completeness, contact details, action verbs, and quantifiable achievement signals.
          </p>
        </div>
      </div>

      {/* Section Analysis */}
      <div className="quality-block mt-4">
        <h4 className="quality-block-title">Section Breakdown</h4>
        <div className="sections-grid">
          {/* Core */}
          <div className="section-group">
            <span className="group-label">Core Sections</span>
            <div className="checklist">
              {sections.core?.map((sec, idx) => (
                <div key={idx} className="check-item">
                  <span className={`status-icon ${sec.present ? 'pass' : 'fail'}`}>
                    {sec.present ? '✓' : '✗'}
                  </span>
                  <span className="sec-name">{sec.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended */}
          <div className="section-group">
            <span className="group-label">Recommended</span>
            <div className="checklist">
              {sections.recommended?.map((sec, idx) => (
                <div key={idx} className="check-item">
                  <span className={`status-icon ${sec.present ? 'pass' : sec.isFresherOptional ? 'warn' : 'fail'}`}>
                    {sec.present ? '✓' : sec.isFresherOptional ? '○' : '⚠'}
                  </span>
                  <span className="sec-name">{sec.name}</span>
                  {sec.isFresherOptional && !sec.present && (
                    <small className="fresher-tag">(Optional for freshers)</small>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Optional */}
          <div className="section-group">
            <span className="group-label">Optional</span>
            <div className="checklist">
              {sections.optional?.map((sec, idx) => (
                <div key={idx} className="check-item">
                  <span className={`status-icon ${sec.present ? 'pass' : 'neutral'}`}>
                    {sec.present ? '✓' : '○'}
                  </span>
                  <span className="sec-name">{sec.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contact Details & Content Signals Grid */}
      <div className="quality-two-col mt-4">
        {/* Contact Info */}
        <div className="sub-block">
          <h4 className="quality-block-title">Contact Information</h4>
          <div className="contact-grid">
            <div className="contact-item">
              <span className={contact.email ? 'pass' : 'fail'}>{contact.email ? '✓' : '✗'}</span>
              <span>Email</span>
            </div>
            <div className="contact-item">
              <span className={contact.phone ? 'pass' : 'fail'}>{contact.phone ? '✓' : '✗'}</span>
              <span>Phone</span>
            </div>
            <div className="contact-item">
              <span className={contact.linkedin ? 'pass' : 'fail'}>{contact.linkedin ? '✓' : '✗'}</span>
              <span>LinkedIn</span>
            </div>
            <div className="contact-item">
              <span className={contact.github ? 'pass' : 'fail'}>{contact.github ? '✓' : '✗'}</span>
              <span>GitHub</span>
            </div>
          </div>
        </div>

        {/* Content Signals */}
        <div className="sub-block">
          <h4 className="quality-block-title">Content Signals</h4>
          <div className="signals-list">
            <div className="signal-row">
              <span>Action Verbs:</span>
              <strong>{content.actionVerbsCount || 0}</strong>
            </div>
            <div className="signal-row">
              <span>Quantifiable Achievements:</span>
              <strong>{content.quantifiableMetricsCount || 0}</strong>
            </div>
            <div className="signal-row">
              <span>Technical Skills Detected:</span>
              <strong>{content.technicalSkillsCount || 0}</strong>
            </div>
            <div className="signal-row">
              <span>Resume Words:</span>
              <strong>{content.wordCount || 0} ({content.estimatedLengthCategory || 'Concise'})</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {warnings && warnings.length > 0 && (
        <div className="quality-block mt-4">
          <h4 className="quality-block-title warning-title">Optimization Suggestions</h4>
          <ul className="warnings-list">
            {warnings.map((warn, i) => (
              <li key={i}>• {warn}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
