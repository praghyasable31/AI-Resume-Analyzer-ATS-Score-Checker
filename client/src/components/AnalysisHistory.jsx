import { useState, useEffect, useCallback } from 'react';
import AtsScoreCard from './AtsScoreCard';
import ScoreBreakdown from './ScoreBreakdown';
import ResumeQualityCard from './ResumeQualityCard';
import AiSuggestions from './AiSuggestions';
import KeywordAnalysis from './KeywordAnalysis';

export default function AnalysisHistory({ refreshKey }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View Details Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState(null);

  // Feedback Notice
  const [notice, setNotice] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://localhost:5000/api/analysis-history');
      if (!response.ok) {
        throw new Error(`Server error (${response.status})`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setHistory(data.data);
      } else {
        throw new Error(data.message || 'Failed to parse history data.');
      }
    } catch (err) {
      console.error('Fetch history error:', err);
      setError(err.message || 'Unable to load analysis history.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshKey]);

  const handleView = async (id) => {
    setViewLoading(true);
    setViewError(null);
    setSelectedItem(null);
    try {
      const response = await fetch(`http://localhost:5000/api/analysis-history/${id}`);
      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }
      const data = await response.json();
      if (data.success && data.data) {
        setSelectedItem(data.data);
      } else {
        throw new Error(data.message || 'Analysis details not found.');
      }
    } catch (err) {
      console.error('View history item error:', err);
      setViewError(err.message || 'Failed to load details for this analysis.');
    } finally {
      setViewLoading(false);
    }
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    
    if (!window.confirm('Are you sure you want to delete this analysis history item?')) {
      return;
    }

    setDeletingId(id);
    setNotice(null);

    try {
      const response = await fetch(`http://localhost:5000/api/analysis-history/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setHistory((prev) => prev.filter((item) => item._id !== id));
        setNotice('Analysis history record deleted successfully.');
        if (selectedItem && selectedItem._id === id) {
          setSelectedItem(null);
        }
        setTimeout(() => setNotice(null), 4000);
      } else {
        alert(data.message || 'Failed to delete history record.');
      }
    } catch (err) {
      console.error('Delete history item error:', err);
      alert('Network error while attempting to delete record.');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'N/A';
    }
  };

  const formatJdPreview = (jdText) => {
    if (!jdText) return 'No job description preview available.';
    const trimmed = jdText.trim();
    if (trimmed.length <= 110) return trimmed;
    return trimmed.substring(0, 110) + '...';
  };

  // Helper to construct component props from selected historical item
  const renderSelectedDetails = (item) => {
    if (!item) return null;

    const atsResult = {
      atsScore: item.atsScore || 0,
      interpretation: item.atsScore >= 80 ? 'Excellent Match' : item.atsScore >= 65 ? 'Good Match' : item.atsScore >= 50 ? 'Needs Improvement' : 'Low Match',
      breakdown: item.scoreBreakdown || {},
      matchedKeywords: item.matchedKeywords || [],
      missingKeywords: item.missingKeywords || [],
      partialKeywords: item.partialKeywords || [],
      stackAnalysis: item.stackAnalysis || {},
      keywordAnalysis: {
        matched: item.matchedKeywords || [],
        missing: item.missingKeywords || []
      }
    };

    const qualityResult = {
      success: true,
      resumeQualityScore: item.resumeQualityScore || 0
    };

    const suggestionsResult = item.aiSuggestions ? {
      success: true,
      suggestions: item.aiSuggestions
    } : null;

    return (
      <div className="history-modal-body">
        <div className="history-detail-header card">
          <div className="detail-meta">
            <h3>{item.resumeFileName || 'resume.pdf'}</h3>
            <span className="history-date-badge">Saved on {formatDate(item.createdAt)}</span>
          </div>
          <div className="detail-jd-box">
            <h4>Target Job Description</h4>
            <p className="detail-jd-text">{item.jobDescription}</p>
          </div>
        </div>

        <div className="results-wrapper">
          <AtsScoreCard atsResult={atsResult} />
          <ScoreBreakdown breakdown={item.scoreBreakdown} />
          <ResumeQualityCard qualityResult={qualityResult} />
          {suggestionsResult ? (
            <AiSuggestions loading={false} suggestionsResult={suggestionsResult} />
          ) : (
            <div className="card ai-card">
              <div className="card-header">
                <h2>AI Resume Suggestions</h2>
              </div>
              <p className="text-muted p-3">No AI suggestions were saved for this historical record.</p>
            </div>
          )}
          <KeywordAnalysis
            keywordAnalysis={atsResult.keywordAnalysis}
            matchedKeywords={item.matchedKeywords}
            missingKeywords={item.missingKeywords}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="card history-card mt-6">
      <div className="history-header">
        <div>
          <h2>Analysis History</h2>
          <p className="history-subtitle">View and compare past ATS &amp; AI resume evaluations.</p>
        </div>
        <button onClick={fetchHistory} className="btn btn-secondary btn-sm" disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh History'}
        </button>
      </div>

      {notice && (
        <div className="alert alert-success mt-3 mb-3">
          <p>{notice}</p>
        </div>
      )}

      {loading ? (
        <div className="history-state-box">
          <span className="spinner"></span>
          <p>Loading analysis history...</p>
        </div>
      ) : error ? (
        <div className="history-state-box error-box">
          <p className="error-text">{error}</p>
          <button onClick={fetchHistory} className="btn btn-action btn-sm mt-3">
            Retry Loading
          </button>
        </div>
      ) : history.length === 0 ? (
        <div className="history-state-box empty-box">
          <span className="empty-icon">📜</span>
          <h3>No previous analyses yet</h3>
          <p>Completed resume analyses will automatically appear here for convenient review and comparison.</p>
        </div>
      ) : (
        <div className="history-grid">
          {history.map((item) => (
            <div key={item._id} className="history-item-card">
              <div className="history-item-top">
                <div className="history-file-info">
                  <span className="file-icon">📄</span>
                  <strong className="file-name" title={item.resumeFileName}>{item.resumeFileName || 'resume.pdf'}</strong>
                </div>
                <span className="history-date">{formatDate(item.createdAt)}</span>
              </div>

              <div className="history-scores-row">
                <div className="history-score-chip ats">
                  <span className="chip-label">ATS Score</span>
                  <span className="chip-value">{item.atsScore ?? 0}%</span>
                </div>
                <div className="history-score-chip quality">
                  <span className="chip-label">Quality</span>
                  <span className="chip-value">{item.resumeQualityScore ?? 0}%</span>
                </div>
              </div>

              <p className="history-jd-preview">
                {formatJdPreview(item.jobDescription)}
              </p>

              <div className="history-item-actions">
                <button
                  onClick={() => handleView(item._id)}
                  className="btn btn-secondary btn-sm"
                  disabled={viewLoading && selectedItem?._id === item._id}
                >
                  {viewLoading && selectedItem?._id === item._id ? 'Loading...' : 'View Details'}
                </button>
                <button
                  onClick={(e) => handleDelete(item._id, e)}
                  className="btn btn-danger-outline btn-sm"
                  disabled={deletingId === item._id}
                >
                  {deletingId === item._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Viewing Historical Analysis */}
      {(selectedItem || viewLoading || viewError) && (
        <div className="history-modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="history-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="history-modal-header">
              <h3>Historical Analysis View</h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                &times;
              </button>
            </div>

            {viewLoading ? (
              <div className="history-state-box p-6">
                <span className="spinner"></span>
                <p>Loading historical record details...</p>
              </div>
            ) : viewError ? (
              <div className="history-state-box error-box p-6">
                <p className="error-text">{viewError}</p>
                <button onClick={() => setSelectedItem(null)} className="btn btn-secondary btn-sm mt-3">
                  Close
                </button>
              </div>
            ) : (
              renderSelectedDetails(selectedItem)
            )}
          </div>
        </div>
      )}
    </div>
  );
}
