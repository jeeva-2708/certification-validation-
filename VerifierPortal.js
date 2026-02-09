import React, { useState } from 'react';
import axios from 'axios';
import './VerifierPortal.css';

function VerifierPortal({ apiUrl, contract }) {
  const [file, setFile] = useState(null);
  const [certificateHash, setCertificateHash] = useState('');
  const [verificationMode, setVerificationMode] = useState('file'); // 'file' or 'hash'
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleVerifyByFile = async (e) => {
    e.preventDefault();

    if (!file) {
      alert('Please select a certificate file');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('certificate', file);

      const response = await axios.post(
        `${apiUrl}/api/verify-certificate`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setResult(response.data);
    } catch (error) {
      console.error('Verification error:', error);
      setResult({
        verified: false,
        error: 'Failed to verify certificate: ' + error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyByHash = async (e) => {
    e.preventDefault();

    if (!certificateHash || certificateHash.trim() === '') {
      alert('Please enter a certificate hash');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.post(
        `${apiUrl}/api/verify-by-hash`,
        { certificateHash: certificateHash.trim() }
      );

      setResult(response.data);
    } catch (error) {
      console.error('Verification error:', error);
      setResult({
        verified: false,
        error: 'Failed to verify certificate: ' + error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const resetForm = () => {
    setFile(null);
    setCertificateHash('');
    setResult(null);
    const fileInput = document.getElementById('file-input');
    if (fileInput) fileInput.value = '';
  };

  return (
    <div className="portal-container">
      <div className="portal-header">
        <h2>🔍 Certificate Verification</h2>
        <p>Verify the authenticity of certificates using blockchain technology</p>
      </div>

      <div className="portal-content">
        {/* Verification Mode Toggle */}
        <div className="mode-toggle">
          <button
            className={`mode-btn ${verificationMode === 'file' ? 'active' : ''}`}
            onClick={() => {
              setVerificationMode('file');
              setResult(null);
            }}
          >
            <span className="icon">📄</span>
            Verify by File
          </button>
          <button
            className={`mode-btn ${verificationMode === 'hash' ? 'active' : ''}`}
            onClick={() => {
              setVerificationMode('hash');
              setResult(null);
            }}
          >
            <span className="icon">#</span>
            Verify by Hash
          </button>
        </div>

        {/* File Upload Mode */}
        {verificationMode === 'file' && (
          <form onSubmit={handleVerifyByFile} className="verify-form">
            <div className="form-group">
              <label htmlFor="file-input">
                Upload Certificate <span className="required">*</span>
              </label>
              <div className="file-upload-area">
                <input
                  id="file-input"
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  disabled={loading}
                />
                {!file ? (
                  <div className="upload-placeholder">
                    <div className="upload-icon">📤</div>
                    <p>Click to upload or drag and drop</p>
                    <small>PDF, JPG, PNG (Max 10MB)</small>
                  </div>
                ) : (
                  <div className="file-preview">
                    <span className="file-icon">📄</span>
                    <div className="file-details">
                      <strong>{file.name}</strong>
                      <small>{(file.size / 1024).toFixed(2)} KB</small>
                    </div>
                    <button
                      type="button"
                      className="remove-file"
                      onClick={() => {
                        setFile(null);
                        document.getElementById('file-input').value = '';
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary verify-btn"
                disabled={loading || !file}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Verifying...
                  </>
                ) : (
                  <>
                    <span>🔍</span> Verify Certificate
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={resetForm}
                disabled={loading}
              >
                Reset
              </button>
            </div>
          </form>
        )}

        {/* Hash Input Mode */}
        {verificationMode === 'hash' && (
          <form onSubmit={handleVerifyByHash} className="verify-form">
            <div className="form-group">
              <label htmlFor="hash-input">
                Certificate Hash <span className="required">*</span>
              </label>
              <input
                id="hash-input"
                type="text"
                value={certificateHash}
                onChange={(e) => setCertificateHash(e.target.value)}
                placeholder="Enter SHA-256 hash (64 characters)"
                required
                disabled={loading}
                className="hash-input"
              />
              <small>Enter the 64-character SHA-256 hash of the certificate</small>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn-primary verify-btn"
                disabled={loading || !certificateHash}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Verifying...
                  </>
                ) : (
                  <>
                    <span>🔍</span> Verify by Hash
                  </>
                )}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={resetForm}
                disabled={loading}
              >
                Reset
              </button>
            </div>
          </form>
        )}

        {/* Verification Results */}
        {result && (
          <div className={`result-card ${result.verified && result.authentic ? 'authentic' : 'invalid'}`}>
            {result.verified && result.authentic ? (
              <>
                <div className="result-header success">
                  <div className="result-icon">✓</div>
                  <div>
                    <h3>Certificate Verified</h3>
                    <p>This certificate is authentic and recorded on the blockchain</p>
                  </div>
                </div>

                <div className="result-details">
                  <div className="detail-row">
                    <span className="label">Student Name:</span>
                    <span className="value">{result.certificate.studentName}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Certificate ID:</span>
                    <span className="value">{result.certificate.certificateId}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Issuing Institution:</span>
                    <span className="value">{result.certificate.issuerName}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Issuer Address:</span>
                    <span className="value">
                      <code>{result.certificate.issuer}</code>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Issue Date:</span>
                    <span className="value">{formatDate(result.certificate.issuedDate)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">Certificate Hash:</span>
                    <span className="value">
                      <code className="hash-display">{result.certificate.hash}</code>
                    </span>
                  </div>
                  <div className="detail-row">
                    <span className="label">IPFS Storage:</span>
                    <span className="value">
                      <a
                        href={`https://ipfs.io/ipfs/${result.certificate.ipfsHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ipfs-link"
                      >
                        View on IPFS →
                      </a>
                    </span>
                  </div>
                </div>

                <div className="blockchain-badge">
                  <span className="badge-icon">⛓️</span>
                  <span>Verified on Blockchain</span>
                </div>
              </>
            ) : (
              <>
                <div className="result-header error">
                  <div className="result-icon">✗</div>
                  <div>
                    <h3>Certificate Not Verified</h3>
                    <p>
                      {result.message || 'This certificate could not be verified on the blockchain'}
                    </p>
                  </div>
                </div>

                <div className="warning-box">
                  <strong>⚠️ Warning:</strong>
                  <p>
                    This certificate was not found in the blockchain records. It may be:
                  </p>
                  <ul>
                    <li>A forged or tampered document</li>
                    <li>Not yet issued on the blockchain</li>
                    <li>Modified after issuance</li>
                  </ul>
                  <p>Please contact the issuing institution to verify authenticity.</p>
                </div>

                {result.uploadedHash && (
                  <div className="hash-info">
                    <strong>Computed Hash:</strong>
                    <code>{result.uploadedHash}</code>
                  </div>
                )}
              </>
            )}

            {result.error && (
              <div className="error-box">
                <strong>Error:</strong> {result.error}
              </div>
            )}
          </div>
        )}

        {/* Information Panel */}
        <div className="info-panel">
          <h4>ℹ️ How Verification Works</h4>
          <div className="info-steps">
            <div className="info-step">
              <div className="step-number">1</div>
              <div className="step-content">
                <strong>Upload Certificate</strong>
                <p>Upload the certificate file you want to verify</p>
              </div>
            </div>
            <div className="info-step">
              <div className="step-number">2</div>
              <div className="step-content">
                <strong>Hash Generation</strong>
                <p>System generates SHA-256 hash of the file</p>
              </div>
            </div>
            <div className="info-step">
              <div className="step-number">3</div>
              <div className="step-content">
                <strong>Blockchain Lookup</strong>
                <p>Hash is checked against blockchain records</p>
              </div>
            </div>
            <div className="info-step">
              <div className="step-number">4</div>
              <div className="step-content">
                <strong>Instant Result</strong>
                <p>Get authentic or forged status immediately</p>
              </div>
            </div>
          </div>
          
          <div className="security-note">
            <strong>🔒 Security Note:</strong>
            <p>
              Even a single pixel change in the certificate will result in a completely 
              different hash, making forgery detection instant and accurate.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifierPortal;
