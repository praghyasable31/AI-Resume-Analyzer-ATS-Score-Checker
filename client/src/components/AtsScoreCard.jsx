import React from 'react';

export default function AtsScoreCard({ atsResult }) {
  if (!atsResult) return null;

  const score = atsResult.atsScore || 0;
  const interpretation = atsResult.interpretation || 'Match Analysis';

  const getBadgeClass = (interp) => {
    switch (interp) {
      case 'Excellent Match': return 'badge-success';
      case 'Good Match': return 'badge-primary';
      case 'Needs Improvement': return 'badge-warning';
      case 'Low Match': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  return (
    <div className="card score-card">
      <div className="score-header">
        <span className="card-subtitle">Overall Compatibility</span>
        <h2>ATS Resume Score</h2>
      </div>

      <div className="score-display">
        <div className="score-ring">
          <span className="score-value">{score}</span>
          <span className="score-max">/ 100</span>
        </div>

        <div className="score-details">
          <div className={`badge ${getBadgeClass(interpretation)}`}>
            {interpretation}
          </div>
          <p className="score-explanation">
            This score is calculated from your resume&apos;s alignment with the selected job description.
          </p>
        </div>
      </div>
    </div>
  );
}
