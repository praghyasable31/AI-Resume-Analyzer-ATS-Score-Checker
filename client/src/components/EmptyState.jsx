import React from 'react';

export default function EmptyState() {
  return (
    <div className="card empty-state-card">
      <div className="empty-state-content">
        <div className="empty-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
        </div>
        <h3>Your ATS report will appear here</h3>
        <p>Upload your resume and save a target job description, then click Analyze Resume to generate your compatibility report.</p>
      </div>
    </div>
  );
}
