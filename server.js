const express = require('express');
const cors = require('cors');
const multer = require('multer');
const crypto = require('crypto');
const { Web3 } = require('web3');
const { create } = require('ipfs-http-client');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// IPFS client setup
const ipfsClient = create({
    host: 'ipfs.infura.io',
    port: 5001,
    protocol: 'https',
    headers: {
        authorization: process.env.IPFS_AUTH || ''
    }
});

// Web3 setup
const web3 = new Web3(process.env.BLOCKCHAIN_RPC || 'http://localhost:8545');

// Contract ABI (simplified - update with your deployed contract ABI)
const contractABI = [
    {
        "inputs": [],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "anonymous": false,
        "inputs": [
            {"indexed": true, "internalType": "bytes32", "name": "certificateHash", "type": "bytes32"},
            {"indexed": false, "internalType": "string", "name": "ipfsHash", "type": "string"},
            {"indexed": true, "internalType": "address", "name": "issuer", "type": "address"},
            {"indexed": false, "internalType": "string", "name": "studentName", "type": "string"},
            {"indexed": false, "internalType": "string", "name": "certificateId", "type": "string"},
            {"indexed": false, "internalType": "uint256", "name": "timestamp", "type": "uint256"}
        ],
        "name": "CertificateIssued",
        "type": "event"
    },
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

const contractAddress = process.env.CONTRACT_ADDRESS;

// Utility function to generate SHA-256 hash
function generateHash(buffer) {
    return crypto.createHash('sha256').update(buffer).digest('hex');
}

// Utility function to convert hex to bytes32
function hexToBytes32(hex) {
    // Remove '0x' prefix if present
    const cleanHex = hex.startsWith('0x') ? hex.slice(2) : hex;
    return '0x' + cleanHex.padStart(64, '0');
}

// Routes

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Certificate Verification API is running',
        timestamp: new Date().toISOString()
    });
});

/**
 * Upload certificate to IPFS and generate hash
 */
app.post('/api/upload-certificate', upload.single('certificate'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Generate SHA-256 hash
        const certificateHash = generateHash(req.file.buffer);
        
        // Upload to IPFS
        const ipfsResult = await ipfsClient.add(req.file.buffer);
        const ipfsHash = ipfsResult.path;

        res.json({
            success: true,
            certificateHash,
            ipfsHash,
            fileName: req.file.originalname,
            fileSize: req.file.size,
            mimeType: req.file.mimetype
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ 
            error: 'Failed to upload certificate',
            details: error.message 
        });
    }
});

/**
 * Issue certificate to blockchain
 */
app.post('/api/issue-certificate', async (req, res) => {
    try {
        const { certificateHash, ipfsHash, studentName, certificateId, signerAddress } = req.body;

        if (!certificateHash || !ipfsHash || !studentName || !certificateId) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Convert hash to bytes32 format
        const bytes32Hash = hexToBytes32(certificateHash);

        // Return transaction data for frontend to sign
        const contract = new web3.eth.Contract(contractABI, contractAddress);
        const txData = contract.methods.issueCertificate(
            bytes32Hash,
            ipfsHash,
            studentName,
            certificateId
        ).encodeABI();

        res.json({
            success: true,
            transactionData: {
                to: contractAddress,
                data: txData,
                from: signerAddress
            },
            certificateHash,
            bytes32Hash
        });

    } catch (error) {
        console.error('Issue certificate error:', error);
        res.status(500).json({ 
            error: 'Failed to prepare certificate issuance',
            details: error.message 
        });
    }
});

/**
 * Verify certificate by comparing hash
 */
app.post('/api/verify-certificate', upload.single('certificate'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        // Generate hash of uploaded certificate
        const uploadedHash = generateHash(req.file.buffer);
        const bytes32Hash = hexToBytes32(uploadedHash);

        // Query blockchain
        const contract = new web3.eth.Contract(contractABI, contractAddress);
        const result = await contract.methods.verifyCertificate(bytes32Hash).call();

        const exists = result[0];

        if (exists) {
            res.json({
                verified: true,
                authentic: true,
                certificate: {
                    hash: uploadedHash,
                    ipfsHash: result[1],
                    issuer: result[2],
                    issuerName: result[3],
                    studentName: result[4],
                    certificateId: result[5],
                    timestamp: Number(result[6]),
                    issuedDate: new Date(Number(result[6]) * 1000).toISOString()
                }
            });
        } else {
            res.json({
                verified: false,
                authentic: false,
                message: 'Certificate not found in blockchain. This may be a forged document.',
                uploadedHash
            });
        }

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ 
            error: 'Failed to verify certificate',
            details: error.message 
        });
    }
});

/**
 * Verify certificate by hash only
 */
app.post('/api/verify-by-hash', async (req, res) => {
    try {
        const { certificateHash } = req.body;

        if (!certificateHash) {
            return res.status(400).json({ error: 'Certificate hash required' });
        }

        const bytes32Hash = hexToBytes32(certificateHash);

        // Query blockchain
        const contract = new web3.eth.Contract(contractABI, contractAddress);
        const result = await contract.methods.verifyCertificate(bytes32Hash).call();

        const exists = result[0];

        if (exists) {
            res.json({
                verified: true,
                authentic: true,
                certificate: {
                    hash: certificateHash,
                    ipfsHash: result[1],
                    issuer: result[2],
                    issuerName: result[3],
                    studentName: result[4],
                    certificateId: result[5],
                    timestamp: Number(result[6]),
                    issuedDate: new Date(Number(result[6]) * 1000).toISOString()
                }
            });
        } else {
            res.json({
                verified: false,
                authentic: false,
                message: 'Certificate not found in blockchain'
            });
        }

    } catch (error) {
        console.error('Verification error:', error);
        res.status(500).json({ 
            error: 'Failed to verify certificate',
            details: error.message 
        });
    }
});

/**
 * Check if address is authorized institution
 */
app.get('/api/check-authorization/:address', async (req, res) => {
    try {
        const { address } = req.params;

        if (!web3.utils.isAddress(address)) {
            return res.status(400).json({ error: 'Invalid Ethereum address' });
        }

        const contract = new web3.eth.Contract(contractABI, contractAddress);
        const isAuthorized = await contract.methods.isAuthorizedInstitution(address).call();

        res.json({
            address,
            isAuthorized
        });

    } catch (error) {
        console.error('Authorization check error:', error);
        res.status(500).json({ 
            error: 'Failed to check authorization',
            details: error.message 
        });
    }
});

/**
 * Get IPFS gateway URL for certificate
 */
app.get('/api/ipfs/:hash', (req, res) => {
    const { hash } = req.params;
    res.json({
        ipfsHash: hash,
        gatewayUrl: `https://ipfs.io/ipfs/${hash}`,
        infuraUrl: `https://ipfs.infura.io/ipfs/${hash}`
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        error: 'Internal server error',
        message: err.message 
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Certificate Verification API running on port ${PORT}`);
    console.log(`📝 Contract Address: ${contractAddress || 'Not configured'}`);
    console.log(`🔗 Blockchain RPC: ${process.env.BLOCKCHAIN_RPC || 'http://localhost:8545'}`);
});

module.exports = app;
