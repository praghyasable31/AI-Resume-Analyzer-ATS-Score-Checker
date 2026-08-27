import React from 'react';

export default function ScoreBreakdown({ breakdown }) {
  if (!breakdown) return null;

  const items = [
    { label: 'Keyword Match', weight: '35%', val: breakdown.keywordMatch || 0 },
    { label: 'Technical Skills', weight: '25%', val: breakdown.technicalSkills || 0 },
    { label: 'Resume Sections', weight: '15%', val: breakdown.sectionScore || 0 },
    { label: 'Experience Relevance', weight: '15%', val: breakdown.experienceRelevance || 0 },
    { label: 'Education Relevance', weight: '10%', val: breakdown.educationRelevance || 0 },
  ];

  return (
    <div className="card breakdown-card">
      <div className="card-header-simple">
        <h3>Score Breakdown</h3>
        <span className="card-hint">Weighted Components</span>
      </div>

      <div className="breakdown-list">
        {items.map((item, index) => (
          <div key={index} className="breakdown-row">
            <div className="row-header">
              <span className="row-label">
                {item.label} <small className="weight-tag">({item.weight})</small>
              </span>
              <strong className="row-val">{item.val}%</strong>
            </div>
            <div className="progress-bg">
              <div
                className="progress-bar"
                style={{ width: `${Math.min(100, Math.max(0, item.val))}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
