import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ResumeUpload from './components/ResumeUpload';
import JobDescription from './components/JobDescription';
import AtsScoreCard from './components/AtsScoreCard';
import ScoreBreakdown from './components/ScoreBreakdown';
import ResumeQualityCard from './components/ResumeQualityCard';
import KeywordAnalysis from './components/KeywordAnalysis';
import AiSuggestions from './components/AiSuggestions';
import EmptyState from './components/EmptyState';
import AnalysisHistory from './components/AnalysisHistory';

function App() {
  const [healthStatus, setHealthStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [healthError, setHealthError] = useState(null);

  // Resume Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(null);
  const [extractedResumeText, setExtractedResumeText] = useState('');
  const [uploadError, setUploadError] = useState(null);

  // Job Description State
  const [jobDescription, setJobDescription] = useState('');
  const [jdSaving, setJdSaving] = useState(false);
  const [jdSuccess, setJdSuccess] = useState(null);
  const [jdError, setJdError] = useState(null);

  // ATS Analysis State
  const [atsAnalyzing, setAtsAnalyzing] = useState(false);
  const [atsResult, setAtsResult] = useState(null);
  const [atsError, setAtsError] = useState(null);

  // Resume Quality State
  const [qualityResult, setQualityResult] = useState(null);
  const [qualityError, setQualityError] = useState(null);

  // AI Suggestions State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState(null);

  // Analysis History Auto-Refresh State
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);

  const checkHealth = async () => {
    setLoading(true);
    setHealthError(null);
    try {
      const response = await fetch('http://localhost:5000/api/health');
      if (!response.ok) {
        throw new Error(`Server returned HTTP status ${response.status}`);
      }
      const data = await response.json();
      setHealthStatus(data);
    } catch (err) {
      setHealthError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setUploadSuccess(null);
    setUploadError(null);
    setExtractedResumeText('');
    setAtsResult(null);
    setQualityResult(null);
    setQualityError(null);
    setAiResult(null);
    setAiError(null);

    if (file) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        setUploadError('Please select a valid PDF file (.pdf)');
        setSelectedFile(null);
        e.target.value = '';
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setUploadError('File size exceeds the 5 MB limit');
        setSelectedFile(null);
        e.target.value = '';
        return;
      }
      setSelectedFile(file);
    } else {
      setSelectedFile(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError('Please select a PDF file to upload');
      return;
    }

    setUploading(true);
    setUploadSuccess(null);
    setUploadError(null);
    setAtsResult(null);
    setQualityResult(null);
    setQualityError(null);
    setAiResult(null);
    setAiError(null);

    try {
      const formData = new FormData();
      formData.append('resume', selectedFile);

      const response = await fetch('http://localhost:5000/api/resume/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Upload failed');
      }

      setUploadSuccess(data);
      setExtractedResumeText(data.extractedText || data.extractedTextPreview || '');
      setSelectedFile(null);
      const fileInput = document.getElementById('resume-file-input');
      if (fileInput) fileInput.value = '';
    } catch (err) {
      setUploadError(err.message || 'Error uploading file');
    } finally {
      setUploading(false);
    }
  };

  const handleJdSubmit = async (e) => {
    e.preventDefault();
    setJdSuccess(null);
    setJdError(null);
    setAtsResult(null);
    setQualityResult(null);
    setAiResult(null);

    const trimmed = jobDescription.trim();
    if (!trimmed) {
      setJdError('Job description cannot be empty.');
      return;
    }
    if (trimmed.length < 50) {
      setJdError('Job description must be at least 50 characters long.');
      return;
    }

    setJdSaving(true);

    try {
      const response = await fetch('http://localhost:5000/api/job-description', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ jobDescription: trimmed }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to save job description');
      }

      setJdSuccess(data);
    } catch (err) {
      setJdError(err.message || 'Error saving job description');
    } finally {
      setJdSaving(false);
    }
  };

  const saveAnalysisHistory = async (analysisPayload) => {
    try {
      await fetch('http://localhost:5000/api/analysis-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(analysisPayload),
      });
      setHistoryRefreshKey((prev) => prev + 1);
    } catch (err) {
      console.error('Non-blocking analysis history save error:', err);
    }
  };

  const fetchAiSuggestions = async (resumeTxt, jdTxt, currentAtsScore, currentQualityScore, missingKwList, historyContext = null) => {
    setAiLoading(true);
    setAiError(null);
    setAiResult(null);

    try {
      const response = await fetch('http://localhost:5000/api/ai/resume-suggestions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: resumeTxt,
          jobDescription: jdTxt,
          atsScore: currentAtsScore,
          resumeQualityScore: currentQualityScore,
          missingKeywords: missingKwList,
        }),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setAiResult(data);
        if (historyContext) {
          saveAnalysisHistory({
            ...historyContext,
            aiSuggestions: data.suggestions || null,
          });
        }
      } else {
        setAiError(data.message || 'AI suggestions are temporarily unavailable.');
      }
    } catch (err) {
      console.error('Non-blocking AI suggestion error:', err);
      setAiError('AI suggestions are temporarily unavailable.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAtsAnalyze = async () => {
    if (!extractedResumeText || extractedResumeText.trim().length === 0) {
      setAtsError('Please upload a PDF resume with readable text first.');
      return;
    }
    if (!jobDescription || jobDescription.trim().length < 50) {
      setAtsError('Please save a valid job description (min 50 characters) first.');
      return;
    }

    setAtsAnalyzing(true);
    setAtsError(null);
    setAtsResult(null);
    setQualityResult(null);
    setQualityError(null);
    setAiResult(null);
    setAiError(null);

    try {
      // 1. Primary ATS Analysis
      const atsResponse = await fetch('http://localhost:5000/api/ats/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          resumeText: extractedResumeText,
          jobDescription: jobDescription.trim(),
        }),
      });

      const atsData = await atsResponse.json();

      if (!atsResponse.ok || !atsData.success) {
        throw new Error(atsData.message || 'Failed to perform ATS keyword analysis');
      }

      setAtsResult(atsData);

      // 2. Secondary Independent Resume Quality Analysis
      let currentQualityScore = 0;
      try {
        const qualityResponse = await fetch('http://localhost:5000/api/resume-analysis/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            resumeText: extractedResumeText,
          }),
        });

        const qualityData = await qualityResponse.json();
        if (qualityResponse.ok && qualityData.success) {
          setQualityResult(qualityData);
          currentQualityScore = qualityData.resumeQualityScore || 0;
        } else {
          setQualityError(qualityData.message || 'Quality check returned non-success response.');
        }
      } catch (qErr) {
        console.error('Non-blocking quality check error:', qErr);
        setQualityError(qErr.message || 'Failed to perform independent resume quality check.');
      }

      const historyPayload = {
        resumeFileName: uploadSuccess?.originalFileName || uploadSuccess?.filename || 'resume.pdf',
        resumeTextLength: extractedResumeText.length,
        jobDescription: jobDescription.trim(),
        atsScore: atsData.atsScore || 0,
        scoreBreakdown: atsData.breakdown || {},
        matchedKeywords: atsData.matchedKeywords || [],
        missingKeywords: atsData.missingKeywords || [],
        partialKeywords: atsData.partialKeywords || [],
        stackAnalysis: atsData.stackAnalysis || {},
        resumeQualityScore: currentQualityScore,
        aiSuggestions: null,
      };

      // Save initial analysis history (non-blocking)
      saveAnalysisHistory(historyPayload);

      // 3. Asynchronous Non-Blocking Gemini AI LLM Analysis
      fetchAiSuggestions(
        extractedResumeText,
        jobDescription.trim(),
        atsData.atsScore || 0,
        currentQualityScore,
        atsData.missingKeywords || [],
        historyPayload
      );

    } catch (err) {
      setAtsError(err.message || 'Error performing ATS analysis');
    } finally {
      setAtsAnalyzing(false);
    }
  };

  const isAnalyzeReady = extractedResumeText.trim().length > 0 && jobDescription.trim().length >= 50;

  return (
    <div className="app-wrapper">
      <Navbar
        loading={loading}
        healthStatus={healthStatus}
        healthError={healthError}
        checkHealth={checkHealth}
      />

      <main className="main-content">
        <div className="container">
          <Hero />

          <div className="analyzer-layout">
            {/* Input Column */}
            <div className="input-column">
              <ResumeUpload
                selectedFile={selectedFile}
                uploading={uploading}
                uploadSuccess={uploadSuccess}
                uploadError={uploadError}
                handleFileChange={handleFileChange}
                handleUpload={handleUpload}
              />

              <JobDescription
                jobDescription={jobDescription}
                setJobDescription={setJobDescription}
                jdSaving={jdSaving}
                jdSuccess={jdSuccess}
                jdError={jdError}
                handleJdSubmit={handleJdSubmit}
              />
            </div>

            {/* Output Column */}
            <div className="output-column">
              <div className="card action-card">
                <div className="card-header">
                  <div className="step-badge">STEP 3</div>
                  <h2>ATS Analysis</h2>
                </div>

                {!isAnalyzeReady && (
                  <div className="readiness-hint">
                    <span className="hint-icon">ℹ</span>
                    <p>
                      {!extractedResumeText && '• Upload your resume PDF '}
                      {!extractedResumeText && jobDescription.trim().length < 50 && 'and '}
                      {jobDescription.trim().length < 50 && '• Save a target job description (min 50 chars) '}
                      to unlock ATS analysis.
                    </p>
                  </div>
                )}

                <button
                  onClick={handleAtsAnalyze}
                  className="btn btn-action btn-full"
                  disabled={!isAnalyzeReady || atsAnalyzing}
                >
                  {atsAnalyzing ? (
                    <span className="btn-loading">
                      <span className="spinner"></span> Running ATS Analysis...
                    </span>
                  ) : (
                    'Analyze Resume'
                  )}
                </button>

                {atsError && (
                  <div className="alert alert-error mt-3">
                    <p>{atsError}</p>
                  </div>
                )}
              </div>

              {/* Results Area */}
              {atsResult ? (
                <div className="results-wrapper">
                  <AtsScoreCard atsResult={atsResult} />
                  <ScoreBreakdown breakdown={atsResult.breakdown} />
                  <ResumeQualityCard qualityResult={qualityResult} error={qualityError} />
                  <AiSuggestions
                    loading={aiLoading}
                    suggestionsResult={aiResult}
                    error={aiError}
                    onRetry={() => {
                      if (extractedResumeText && jobDescription) {
                        fetchAiSuggestions(
                          extractedResumeText,
                          jobDescription.trim(),
                          atsResult.atsScore || 0,
                          qualityResult ? (qualityResult.resumeQualityScore || 0) : 0,
                          atsResult.missingKeywords || []
                        );
                      }
                    }}
                  />
                  <KeywordAnalysis
                    keywordAnalysis={atsResult.keywordAnalysis}
                    matchedKeywords={atsResult.matchedKeywords}
                    missingKeywords={atsResult.missingKeywords}
                  />
                </div>
              ) : (
                <EmptyState />
              )}
            </div>
          </div>

          {/* Analysis History Section */}
          <AnalysisHistory refreshKey={historyRefreshKey} />
        </div>
      </main>

      <footer className="app-footer">
        <div className="container">
          <p>© {new Date().getFullYear()} ATS Resume Pro. Deterministic ATS Scoring &amp; AI Resume Intelligence Platform.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
