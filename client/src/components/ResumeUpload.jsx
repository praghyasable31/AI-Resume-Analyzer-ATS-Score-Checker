import React from 'react';

export default function ResumeUpload({
  selectedFile,
  uploading,
  uploadSuccess,
  uploadError,
  handleFileChange,
  handleUpload
}) {
  return (
    <div className="card upload-card">
      <div className="card-header">
        <div className="step-badge">STEP 1</div>
        <h2>Upload Resume</h2>
      </div>

      <form onSubmit={handleUpload} className="upload-form">
        <div className="dropzone-wrapper">
          <input
            id="resume-file-input"
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            disabled={uploading}
            className="file-input-hidden"
          />
          <label htmlFor="resume-file-input" className="dropzone-label">
            <div className="dropzone-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="12" y1="18" x2="12" y2="12"></line>
                <polyline points="9 15 12 12 15 15"></polyline>
              </svg>
            </div>
            <span className="dropzone-text">
              {selectedFile ? selectedFile.name : 'Click to select or drag & drop your resume PDF'}
            </span>
            <span className="dropzone-subtext">PDF files only (Maximum 5 MB)</span>
          </label>
        </div>

        {selectedFile && (
          <div className="selected-file-banner">
            <div className="file-meta">
              <span className="file-name">{selectedFile.name}</span>
              <span className="file-size">({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)</span>
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={uploading}
            >
              {uploading ? 'Processing PDF.js...' : 'Upload File'}
            </button>
          </div>
        )}
      </form>

      {uploadError && (
        <div className="alert alert-error">
          <p>{uploadError}</p>
        </div>
      )}

      {uploadSuccess && (
        <div className="alert alert-success">
          <div className="alert-header">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <span>{uploadSuccess.message}</span>
          </div>

          <div className="extracted-meta">
            <div className="meta-row">
              <span>File Name:</span>
              <strong>{uploadSuccess.originalFileName}</strong>
            </div>
            <div className="meta-row">
              <span>Extracted Text Length:</span>
              <strong>{uploadSuccess.extractedTextLength} characters</strong>
            </div>
          </div>

          {uploadSuccess.extractedTextPreview ? (
            <div className="text-preview-box">
              <span className="preview-heading">Extracted Text Preview:</span>
              <p className="preview-text">{uploadSuccess.extractedTextPreview}</p>
            </div>
          ) : (
            <p className="alert-warning-text">
              No extractable text found (file may be scanned/image-only).
            </p>
          )}
        </div>
      )}
    </div>
  );
}
