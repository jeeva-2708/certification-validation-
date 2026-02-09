import React, { useState } from 'react';
import axios from 'axios';
import './InstitutionPortal.css';

function InstitutionPortal({ apiUrl, contract, signer, account, isAuthorized }) {
  const [file, setFile] = useState(null);
  const [studentName, setStudentName] = useState('');
  const [certificateId, setCertificateId] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [certificateHash, setCertificateHash] = useState('');
  const [ipfsHash, setIpfsHash] = useState('');
  const [txHash, setTxHash] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }
      setFile(selectedFile);
      setStatus(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file || !studentName || !certificateId) {
      alert('Please fill in all fields');
      return;
    }

    if (!contract || !signer) {
      alert('Please connect your wallet first');
      return;
    }

    if (!isAuthorized) {
      alert('Your account is not authorized to issue certificates');
      return;
    }

    setLoading(true);
    setStatus(null);
    setTxHash('');

    try {
      // Step 1: Upload to IPFS and generate hash
      setStatus({ type: 'info', message: 'Uploading certificate to IPFS and generating hash...' });
      
      const formData = new FormData();
      formData.append('certificate', file);

      const uploadResponse = await axios.post(
        `${apiUrl}/api/upload-certificate`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      const { certificateHash, ipfsHash: uploadedIpfsHash } = uploadResponse.data;
      setCertificateHash(certificateHash);
      setIpfsHash(uploadedIpfsHash);

      // Step 2: Issue certificate on blockchain
      setStatus({ type: 'info', message: 'Issuing certificate on blockchain...' });

      // Convert hash to bytes32
      const bytes32Hash = '0x' + certificateHash.padStart(64, '0');

      // Call smart contract
      const tx = await contract.issueCertificate(
        bytes32Hash,
        uploadedIpfsHash,
        studentName,
        certificateId
      );

      setStatus({ type: 'info', message: 'Transaction submitted. Waiting for confirmation...' });
      setTxHash(tx.hash);

      // Wait for transaction confirmation
      const receipt = await tx.wait();

      setStatus({
        type: 'success',
        message: 'Certificate successfully issued on blockchain!',
        details: {
          certificateHash,
          ipfsHash: uploadedIpfsHash,
          transactionHash: receipt.hash,
          blockNumber: receipt.blockNumber
        }
      });

    } catch (error) {
      console.error('Error issuing certificate:', error);
      setStatus({
        type: 'error',
        message: 'Failed to issue certificate',
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setStudentName('');
    setCertificateId('');
    setStatus(null);
    setCertificateHash('');
    setIpfsHash('');
    setTxHash('');
    document.getElementById('file-input').value = '';
  };

  if (!isAuthorized) {
    return (
      <div className="portal-container">
        <div className="unauthorized-message">
          <div className="icon">🔒</div>
          <h2>Access Restricted</h2>
          <p>Only authorized institutions can issue certificates.</p>
          <p>Your account: <code>{account}</code></p>
          <p>Please contact the system administrator to get authorization.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="portal-container">
      <div className="portal-header">
        <h2>🏛️ Institution Portal</h2>
        <p>Issue blockchain-verified certificates</p>
      </div>

      <div className="portal-content">
        <form onSubmit={handleSubmit} className="issue-form">
          <div className="form-section">
            <h3>Certificate Details</h3>
            
            <div className="form-group">
              <label htmlFor="student-name">
                Student Name <span className="required">*</span>
              </label>
              <input
                id="student-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter student's full name"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="certificate-id">
                Certificate ID <span className="required">*</span>
              </label>
              <input
                id="certificate-id"
                type="text"
                value={certificateId}
                onChange={(e) => setCertificateId(e.target.value)}
                placeholder="e.g., CERT-2024-001"
                required
                disabled={loading}
              />
              <small>Unique identifier for this certificate</small>
            </div>

            <div className="form-group">
              <label htmlFor="file-input">
                Certificate File <span className="required">*</span>
              </label>
              <div className="file-upload-wrapper">
                <input
                  id="file-input"
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  required
                  disabled={loading}
                />
                {file && (
                  <div className="file-info">
                    <span className="file-icon">📄</span>
                    <span className="file-name">{file.name}</span>
                    <span className="file-size">
                      ({(file.size / 1024).toFixed(2)} KB)
                    </span>
                  </div>
                )}
              </div>
              <small>Supported formats: PDF, JPG, PNG (Max 10MB)</small>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !file || !studentName || !certificateId}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Processing...
                </>
              ) : (
                <>
                  <span>✓</span> Issue Certificate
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

        {/* Status Messages */}
        {status && (
          <div className={`status-card ${status.type}`}>
            <div className="status-header">
              {status.type === 'success' && <span className="status-icon">✓</span>}
              {status.type === 'error' && <span className="status-icon">✗</span>}
              {status.type === 'info' && <span className="status-icon">ℹ</span>}
              <h4>{status.message}</h4>
            </div>

            {status.details && (
              <div className="status-details">
                <div className="detail-item">
                  <strong>Certificate Hash:</strong>
                  <code>{status.details.certificateHash}</code>
                </div>
                <div className="detail-item">
                  <strong>IPFS Hash:</strong>
                  <code>{status.details.ipfsHash}</code>
                  <a
                    href={`https://ipfs.io/ipfs/${status.details.ipfsHash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link"
                  >
                    View on IPFS
                  </a>
                </div>
                <div className="detail-item">
                  <strong>Transaction Hash:</strong>
                  <code>{status.details.transactionHash}</code>
                </div>
                <div className="detail-item">
                  <strong>Block Number:</strong>
                  <code>{status.details.blockNumber}</code>
                </div>
              </div>
            )}

            {status.error && (
              <div className="error-details">
                <strong>Error:</strong> {status.error}
              </div>
            )}

            {txHash && !status.details && (
              <div className="tx-pending">
                <strong>Transaction Hash:</strong>
                <code>{txHash}</code>
                <p>Waiting for confirmation...</p>
              </div>
            )}
          </div>
        )}

        {/* Information Panel */}
        <div className="info-panel">
          <h4>ℹ️ How It Works</h4>
          <ol>
            <li>Upload the certificate file (PDF, JPG, or PNG)</li>
            <li>Enter student details and certificate ID</li>
            <li>System generates SHA-256 hash of the certificate</li>
            <li>Certificate is stored on IPFS (decentralized storage)</li>
            <li>Hash and metadata are recorded on the blockchain</li>
            <li>Transaction is signed using your MetaMask wallet</li>
            <li>Certificate becomes permanently verifiable</li>
          </ol>
        </div>
      </div>
    </div>
  );
}

export default InstitutionPortal;
