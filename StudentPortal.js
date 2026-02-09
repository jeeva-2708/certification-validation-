import React, { useState } from 'react';
import axios from 'axios';
import './StudentPortal.css';

function StudentPortal({ apiUrl, contract, account }) {
  const [certificateHash, setCertificateHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!certificateHash || certificateHash.trim() === '') {
      alert('Please enter a certificate hash');
      return;
    }

    setLoading(true);
    setError(null);
    setCertificate(null);

    try {
      const response = await axios.post(
        `${apiUrl}/api/verify-by-hash`,
        { certificateHash: certificateHash.trim() }
      );

      if (response.data.verified && response.data.authentic) {
        setCertificate(response.data.certificate);
      } else {
        setError('Certificate not found. Please check the hash and try again.');
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Failed to retrieve certificate: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFromIPFS = () => {
    if (certificate && certificate.ipfsHash) {
      window.open(`https://ipfs.io/ipfs/${certificate.ipfsHash}`, '_blank');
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

  const resetSearch = () => {
    setCertificateHash('');
    setCertificate(null);
    setError(null);
  };

  return (
    <div className="portal-container">
      <div className="portal-header">
        <h2>👤 Student Portal</h2>
        <p>Access and verify your certificates</p>
      </div>

      <div className="portal-content">
        <form onSubmit={handleSearch} className="search-form">
          <div className="form-group">
            <label htmlFor="cert-hash">
              Enter Your Certificate Hash <span className="required">*</span>
            </label>
            <input
              id="cert-hash"
              type="text"
              value={certificateHash}
              onChange={(e) => setCertificateHash(e.target.value)}
              placeholder="Enter the SHA-256 hash of your certificate"
              required
              disabled={loading}
              className="hash-input"
            />
            <small>
              You can find this hash in the certificate issuance confirmation email 
              or by contacting your institution.
            </small>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !certificateHash}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Searching...
                </>
              ) : (
                <>
                  <span>🔍</span> Find My Certificate
                </>
              )}
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={resetSearch}
              disabled={loading}
            >
              Reset
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="error-card">
            <div className="error-icon">⚠️</div>
            <div className="error-content">
              <h4>Certificate Not Found</h4>
              <p>{error}</p>
            </div>
          </div>
        )}

        {/* Certificate Display */}
        {certificate && (
          <div className="certificate-card">
            <div className="certificate-header">
              <div className="verified-badge">
                <span className="badge-icon">✓</span>
                <span>Blockchain Verified</span>
              </div>
              <h3>Your Certificate</h3>
            </div>

            <div className="certificate-details">
              <div className="detail-section">
                <h4>Student Information</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Name:</span>
                    <span className="value">{certificate.studentName}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Certificate ID:</span>
                    <span className="value">{certificate.certificateId}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h4>Issuing Institution</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Institution:</span>
                    <span className="value">{certificate.issuerName}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Issuer Address:</span>
                    <span className="value">
                      <code className="address">{certificate.issuer}</code>
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Issue Date:</span>
                    <span className="value">{formatDate(certificate.issuedDate)}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h4>Blockchain Information</h4>
                <div className="detail-grid">
                  <div className="detail-item full-width">
                    <span className="label">Certificate Hash:</span>
                    <span className="value">
                      <code className="hash">{certificate.hash}</code>
                    </span>
                  </div>
                  <div className="detail-item full-width">
                    <span className="label">IPFS Hash:</span>
                    <span className="value">
                      <code className="hash">{certificate.ipfsHash}</code>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="certificate-actions">
              <button
                className="btn-download"
                onClick={handleDownloadFromIPFS}
              >
                <span>📥</span> Download from IPFS
              </button>
              <button
                className="btn-share"
                onClick={() => {
                  navigator.clipboard.writeText(certificate.hash);
                  alert('Certificate hash copied to clipboard!');
                }}
              >
                <span>📋</span> Copy Hash
              </button>
            </div>

            <div className="verification-info">
              <h4>🔒 Verification Information</h4>
              <p>
                This certificate has been cryptographically verified and is permanently 
                recorded on the blockchain. The hash above serves as a unique fingerprint 
                that can be used by anyone to verify the authenticity of this certificate.
              </p>
              <p>
                <strong>To share your certificate:</strong> Provide the certificate hash 
                to employers or institutions, who can verify it using the Verification Portal.
              </p>
            </div>
          </div>
        )}

        {/* Information Panel */}
        {!certificate && !error && (
          <div className="info-panel">
            <h4>ℹ️ How to Find Your Certificate</h4>
            <div className="info-content">
              <p>To access your certificate, you need the SHA-256 hash that was generated when it was issued.</p>
              
              <div className="info-steps">
                <div className="step">
                  <div className="step-number">1</div>
                  <div className="step-text">
                    <strong>Check your email</strong>
                    <p>The certificate hash was sent to you when it was issued</p>
                  </div>
                </div>
                <div className="step">
                  <div className="step-number">2</div>
                  <div className="step-text">
                    <strong>Contact your institution</strong>
                    <p>Request the hash from the institution that issued your certificate</p>
                  </div>
                </div>
                <div className="step">
                  <div className="step-number">3</div>
                  <div className="step-text">
                    <strong>Enter the hash</strong>
                    <p>Paste the 64-character hash in the field above and search</p>
                  </div>
                </div>
              </div>

              <div className="tips-box">
                <h5>💡 Tips</h5>
                <ul>
                  <li>The certificate hash is a unique 64-character hexadecimal string</li>
                  <li>Keep your certificate hash safe - it's the key to accessing your certificate</li>
                  <li>You can share this hash with anyone who needs to verify your certificate</li>
                  <li>The hash cannot be used to forge your certificate - it's completely secure</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentPortal;
