import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import './App.css';
import InstitutionPortal from './components/InstitutionPortal';
import VerifierPortal from './components/VerifierPortal';
import StudentPortal from './components/StudentPortal';

const CONTRACT_ABI = [
  {
    "inputs": [
      {"internalType": "address", "name": "institution", "type": "address"},
      {"internalType": "string", "name": "name", "type": "string"}
    ],
    "name": "authorizeInstitution",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "certificateHash", "type": "bytes32"},
      {"internalType": "string", "name": "ipfsHash", "type": "string"},
      {"internalType": "string", "name": "studentName", "type": "string"},
      {"internalType": "string", "name": "certificateId", "type": "string"}
    ],
    "name": "issueCertificate",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "certificateHash", "type": "bytes32"}
    ],
    "name": "verifyCertificate",
    "outputs": [
      {"internalType": "bool", "name": "exists", "type": "bool"},
      {"internalType": "string", "name": "ipfsHash", "type": "string"},
      {"internalType": "address", "name": "issuer", "type": "address"},
      {"internalType": "string", "name": "issuerName", "type": "string"},
      {"internalType": "string", "name": "studentName", "type": "string"},
      {"internalType": "string", "name": "certificateId", "type": "string"},
      {"internalType": "uint256", "name": "timestamp", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "institution", "type": "address"}
    ],
    "name": "isAuthorizedInstitution",
    "outputs": [
      {"internalType": "bool", "name": "", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  }
];

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';
const CONTRACT_ADDRESS = process.env.REACT_APP_CONTRACT_ADDRESS;

function App() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState('verifier');
  const [connecting, setConnecting] = useState(false);
  const [networkError, setNetworkError] = useState(null);

  useEffect(() => {
    checkConnection();
  }, []);

  useEffect(() => {
    if (account && contract) {
      checkAuthorization();
    }
  }, [account, contract]);

  const checkConnection = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ 
          method: 'eth_accounts' 
        });
        if (accounts.length > 0) {
          await connectWallet();
        }
      } catch (error) {
        console.error('Error checking connection:', error);
      }
    }
  };

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      alert('Please install MetaMask to use this application');
      return;
    }

    try {
      setConnecting(true);
      setNetworkError(null);

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      // Check network
      const network = await provider.getNetwork();
      console.log('Connected to network:', network.chainId);

      setProvider(provider);
      setSigner(signer);
      setAccount(address);

      // Initialize contract
      if (CONTRACT_ADDRESS) {
        const contractInstance = new ethers.Contract(
          CONTRACT_ADDRESS,
          CONTRACT_ABI,
          signer
        );
        setContract(contractInstance);
      }

      // Listen for account changes
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

    } catch (error) {
      console.error('Error connecting wallet:', error);
      alert('Failed to connect wallet: ' + error.message);
    } finally {
      setConnecting(false);
    }
  };

  const handleAccountsChanged = (accounts) => {
    if (accounts.length === 0) {
      setAccount(null);
      setContract(null);
      setIsAuthorized(false);
    } else {
      window.location.reload();
    }
  };

  const handleChainChanged = () => {
    window.location.reload();
  };

  const disconnectWallet = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setIsAuthorized(false);
  };

  const checkAuthorization = async () => {
    try {
      const authorized = await contract.isAuthorizedInstitution(account);
      setIsAuthorized(authorized);
    } catch (error) {
      console.error('Error checking authorization:', error);
      setIsAuthorized(false);
    }
  };

  const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">🎓</div>
              <h1>CertiChain</h1>
              <span className="tagline">Blockchain Certificate Verification</span>
            </div>
            
            <div className="wallet-section">
              {!account ? (
                <button 
                  className="connect-btn"
                  onClick={connectWallet}
                  disabled={connecting}
                >
                  {connecting ? 'Connecting...' : '🔗 Connect Wallet'}
                </button>
              ) : (
                <div className="wallet-info">
                  <div className="account-badge">
                    <span className="status-dot"></span>
                    <span className="address">{shortenAddress(account)}</span>
                    {isAuthorized && <span className="authorized-badge">✓ Authorized</span>}
                  </div>
                  <button className="disconnect-btn" onClick={disconnectWallet}>
                    Disconnect
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="nav-tabs">
        <div className="container">
          <div className="tabs">
            <button
              className={`tab ${activeTab === 'verifier' ? 'active' : ''}`}
              onClick={() => setActiveTab('verifier')}
            >
              <span className="tab-icon">🔍</span>
              Verify Certificate
            </button>
            <button
              className={`tab ${activeTab === 'student' ? 'active' : ''}`}
              onClick={() => setActiveTab('student')}
            >
              <span className="tab-icon">👤</span>
              Student Portal
            </button>
            <button
              className={`tab ${activeTab === 'institution' ? 'active' : ''}`}
              onClick={() => setActiveTab('institution')}
              disabled={!account || !isAuthorized}
            >
              <span className="tab-icon">🏛️</span>
              Institution Portal
              {!account && <span className="lock-icon">🔒</span>}
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        <div className="container">
          {activeTab === 'verifier' && (
            <VerifierPortal 
              apiUrl={API_BASE_URL}
              contract={contract}
            />
          )}
          
          {activeTab === 'student' && (
            <StudentPortal 
              apiUrl={API_BASE_URL}
              contract={contract}
              account={account}
            />
          )}
          
          {activeTab === 'institution' && (
            <InstitutionPortal
              apiUrl={API_BASE_URL}
              contract={contract}
              signer={signer}
              account={account}
              isAuthorized={isAuthorized}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <p>© 2024 CertiChain - Blockchain Certificate Verification System</p>
            <p className="footer-info">
              Powered by Ethereum • IPFS • SHA-256 Cryptographic Hashing
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
