import React from 'react';

export default function JobDescription({
  jobDescription,
  setJobDescription,
  jdSaving,
  jdSuccess,
  jdError,
  handleJdSubmit
}) {
  const isTooShort = jobDescription.trim().length > 0 && jobDescription.trim().length < 50;

  return (
    <div className="card jd-card">
      <div className="card-header">
        <div className="step-badge">STEP 2</div>
        <h2>Job Description</h2>
      </div>

      <form onSubmit={handleJdSubmit} className="jd-form">
        <div className="form-group">
          <label htmlFor="jd-textarea" className="form-label">
            Paste Target Job Requirements
          </label>
          <textarea
            id="jd-textarea"
            rows={6}
            className={`form-textarea ${isTooShort ? 'has-error' : ''}`}
            placeholder="Paste the target job description here (minimum 50 characters)... e.g., We are seeking a Full Stack Developer with React, Node.js, Express, and MongoDB experience..."
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value);
            }}
            disabled={jdSaving}
          />
          <div className="form-footer">
            <span className="char-counter">
              {jobDescription.length} characters
            </span>
            {isTooShort && (
              <span className="validation-hint warning">
                Minimum 50 characters required ({50 - jobDescription.trim().length} more)
              </span>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-secondary"
          disabled={!jobDescription.trim() || jobDescription.trim().length < 50 || jdSaving}
        >
          {jdSaving ? 'Saving Job Description...' : 'Save Job Description'}
        </button>
      </form>

      {jdError && (
        <div className="alert alert-error">
          <p>{jdError}</p>
        </div>
      )}

      {jdSuccess && (
        <div className="alert alert-success">
          <div className="alert-header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>{jdSuccess.message}</span>
          </div>
          <p className="alert-subtext">Saved {jdSuccess.characterCount} characters for ATS evaluation.</p>
        </div>
      )}
    </div>
  );
}
