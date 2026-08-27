import React from 'react';

export default function Navbar({ loading, healthStatus, healthError, checkHealth }) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="brand">
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <span className="brand-name">ATS Resume Pro</span>
          <span className="brand-badge">SaaS Edition</span>
        </div>

        <div className="navbar-status">
          {loading && <span className="status-indicator loading">Checking server...</span>}
          {!loading && healthStatus && (
            <span className="status-indicator online" title={healthStatus.message}>
              <span className="dot online-dot"></span> System Online
            </span>
          )}
          {!loading && healthError && (
            <button className="status-indicator offline-btn" onClick={checkHealth} title={healthError}>
              <span className="dot offline-dot"></span> System Offline (Retry)
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
