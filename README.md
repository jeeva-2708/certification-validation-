# 🎓 CertiChain - Blockchain Certificate Verification System

A full-stack decentralized application for issuing and verifying certificates using blockchain technology, SHA-256 cryptographic hashing, and IPFS distributed storage.

## 🌟 Features

### Core Functionality
- **Hash-Based Security**: SHA-256 cryptographic hashing for tamper-proof certificate fingerprinting
- **Blockchain Integration**: Immutable record storage on Ethereum/Polygon blockchain
- **Instant Verification**: Real-time certificate authenticity verification
- **IPFS Storage**: Decentralized file storage to minimize blockchain costs
- **Role-Based Access Control**: Secure authorization system for institutions

### Three Main Portals
1. **Institution Portal** - For authorized organizations to issue certificates
2. **Verifier Portal** - Public portal for anyone to verify certificates
3. **Student Portal** - For certificate holders to access their credentials

## 🏗️ Architecture

### Technology Stack

**Smart Contract Layer**
- Solidity ^0.8.19
- Ethereum/Polygon blockchain
- Gas-optimized for cost efficiency

**Backend**
- Node.js with Express.js
- Web3.js for blockchain interaction
- IPFS HTTP client for decentralized storage
- Multer for file handling
- Crypto module for SHA-256 hashing

**Frontend**
- React 18
- Ethers.js for wallet integration
- Axios for API communication
- Responsive CSS design

## 📋 Prerequisites

- Node.js (v16 or higher)
- MetaMask browser extension
- IPFS account (Infura or local node)
- Blockchain RPC endpoint (Alchemy, Infura, or local)

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd blockchain-certificate-system
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

**Backend (.env)**
```bash
cd backend
cp .env.example .env
# Edit .env with your configuration
```

Required variables:
- `PORT`: API server port (default: 5000)
- `BLOCKCHAIN_RPC`: Your blockchain RPC URL
- `CONTRACT_ADDRESS`: Deployed smart contract address
- `IPFS_AUTH`: Base64 encoded IPFS credentials

**Frontend (.env)**
```bash
cd frontend
cp .env.example .env
# Edit .env with your configuration
```

Required variables:
- `REACT_APP_API_URL`: Backend API URL
- `REACT_APP_CONTRACT_ADDRESS`: Deployed smart contract address

## 📝 Smart Contract Deployment

### Using Remix IDE (Recommended for beginners)

1. Open [Remix IDE](https://remix.ethereum.org/)
2. Create a new file `CertificateVerification.sol`
3. Copy the contract code from `contracts/CertificateVerification.sol`
4. Compile the contract (Solidity 0.8.19)
5. Connect MetaMask to your desired network
6. Deploy the contract
7. Copy the deployed contract address
8. Update `.env` files with the contract address

### Using Hardhat (For advanced users)

```bash
# Install Hardhat
npm install --save-dev hardhat @nomiclabs/hardhat-ethers ethers

# Initialize Hardhat project
npx hardhat

# Create deployment script
# See hardhat.config.js and scripts/deploy.js

# Deploy to testnet
npx hardhat run scripts/deploy.js --network mumbai
```

## 🔧 Configuration

### IPFS Setup

**Option 1: Infura IPFS**
1. Sign up at [Infura](https://infura.io/)
2. Create a new IPFS project
3. Get your Project ID and Project Secret
4. Encode credentials: `echo -n "PROJECT_ID:PROJECT_SECRET" | base64`
5. Add to backend `.env`: `IPFS_AUTH=Basic YOUR_BASE64_STRING`

**Option 2: Local IPFS Node**
```bash
# Install IPFS
# See https://docs.ipfs.io/install/

# Start IPFS daemon
ipfs daemon

# Update backend .env
IPFS_HOST=localhost
IPFS_PORT=5001
IPFS_PROTOCOL=http
```

### Blockchain Network Configuration

**Development (Ganache)**
```
BLOCKCHAIN_RPC=http://localhost:8545
```

**Testnet (Polygon Mumbai)**
```
BLOCKCHAIN_RPC=https://polygon-mumbai.g.alchemy.com/v2/YOUR_API_KEY
REACT_APP_CHAIN_ID=80001
```

**Mainnet (Polygon)**
```
BLOCKCHAIN_RPC=https://polygon-mainnet.g.alchemy.com/v2/YOUR_API_KEY
REACT_APP_CHAIN_ID=137
```

## 🏃 Running the Application

### Start Backend Server
```bash
cd backend
npm start

# Or with auto-reload
npm run dev
```

Backend will run on `http://localhost:5000`

### Start Frontend Application
```bash
cd frontend
npm start
```

Frontend will open at `http://localhost:3000`

## 📖 Usage Guide

### For Institutions

1. **Connect Wallet**: Click "Connect Wallet" and approve MetaMask connection
2. **Verify Authorization**: Ensure your address is authorized (contact admin)
3. **Navigate to Institution Portal**
4. **Fill Certificate Details**:
   - Student name
   - Certificate ID (unique identifier)
   - Upload certificate file (PDF/JPG/PNG)
5. **Issue Certificate**:
   - System generates SHA-256 hash
   - Uploads file to IPFS
   - Records hash on blockchain
   - MetaMask prompts for transaction approval
6. **Save Certificate Hash**: Provide to student for future verification

### For Verifiers

1. **Navigate to Verifier Portal** (no wallet required)
2. **Choose Verification Method**:
   - Upload certificate file
   - OR enter certificate hash
3. **Verify**: System compares hash with blockchain records
4. **View Results**:
   - ✓ **Authentic**: Shows issuer, date, student details
   - ✗ **Invalid**: Certificate not found or tampered

### For Students

1. **Navigate to Student Portal**
2. **Enter Certificate Hash** (provided by institution)
3. **View Certificate Details**:
   - Student information
   - Issuing institution
   - Issue date
   - Blockchain verification
4. **Download from IPFS**
5. **Share Hash** with employers/institutions for verification

## 🔐 Security Features

### Cryptographic Security
- **SHA-256 Hashing**: Creates unique fingerprint of each certificate
- **Tamper Detection**: Any modification changes the hash completely
- **Digital Signatures**: Transactions signed by issuer's private key

### Access Control
- **RBAC Implementation**: Only authorized institutions can issue
- **Owner Control**: Contract owner manages institution authorization
- **Public Verification**: Anyone can verify, maintaining transparency

### Data Integrity
- **Immutable Blockchain**: Records cannot be altered or deleted
- **Decentralized Storage**: Files stored on IPFS, not blockchain
- **Timestamp Verification**: Issue date permanently recorded

## 🛠️ API Endpoints

### Health Check
```
GET /api/health
```

### Upload Certificate
```
POST /api/upload-certificate
Content-Type: multipart/form-data
Body: { certificate: File }
```

### Issue Certificate
```
POST /api/issue-certificate
Body: {
  certificateHash: string,
  ipfsHash: string,
  studentName: string,
  certificateId: string,
  signerAddress: string
}
```

### Verify Certificate by File
```
POST /api/verify-certificate
Content-Type: multipart/form-data
Body: { certificate: File }
```

### Verify Certificate by Hash
```
POST /api/verify-by-hash
Body: { certificateHash: string }
```

### Check Authorization
```
GET /api/check-authorization/:address
```

## 📊 Smart Contract Functions

### Owner Functions
```solidity
authorizeInstitution(address institution, string name)
revokeInstitution(address institution)
```

### Institution Functions
```solidity
issueCertificate(
  bytes32 certificateHash,
  string ipfsHash,
  string studentName,
  string certificateId
)
```

### Public Functions
```solidity
verifyCertificate(bytes32 certificateHash)
isAuthorizedInstitution(address institution)
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Frontend Tests
```bash
cd frontend
npm test
```

### Smart Contract Tests
```bash
npx hardhat test
```

## 🌐 Deployment

### Backend Deployment (Heroku)
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Set environment variables
heroku config:set BLOCKCHAIN_RPC=your_rpc_url
heroku config:set CONTRACT_ADDRESS=your_contract_address

# Deploy
git push heroku main
```

### Frontend Deployment (Vercel/Netlify)
```bash
# Build production version
npm run build

# Deploy to Vercel
vercel deploy

# Or deploy to Netlify
netlify deploy --prod
```

## 📈 Gas Optimization Tips

1. **Batch Operations**: Issue multiple certificates in one transaction
2. **Use Polygon**: Lower gas fees than Ethereum mainnet
3. **Store Only Hashes**: Keep large data on IPFS
4. **Optimize Contract**: Remove unnecessary state variables

## 🔍 Troubleshooting

### MetaMask Connection Issues
- Ensure MetaMask is installed and unlocked
- Check if connected to correct network
- Clear MetaMask cache if needed

### Transaction Failures
- Check gas limit settings
- Ensure sufficient balance for gas fees
- Verify contract address is correct

### IPFS Upload Failures
- Verify IPFS credentials
- Check file size limits (10MB default)
- Try alternative IPFS gateway

### Verification Failures
- Ensure certificate file is unchanged
- Check blockchain connection
- Verify contract is deployed

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Team

Based on the Certificate Forgery Detection and Verification System project by:
- Bharathvaj V
- Harini R
- Jeeva V
- Kirushonthu N

Guide: Mrs. S. Gayathri M.E. - Assistant Professor

## 📞 Support

For issues, questions, or contributions:
- Open an issue on GitHub
- Contact the development team
- Check documentation wiki

## 🎯 Future Enhancements

- [ ] Multi-signature authorization
- [ ] Certificate templates
- [ ] Batch certificate issuance
- [ ] QR code generation
- [ ] Email notifications
- [ ] Certificate expiry management
- [ ] Analytics dashboard
- [ ] Mobile application
- [ ] Multi-chain support
- [ ] Layer 2 scaling solutions

## 🙏 Acknowledgments

- Ethereum Foundation
- IPFS/Protocol Labs
- OpenZeppelin for smart contract patterns
- MetaMask team
- Infura for infrastructure

---

**Built with ❤️ using Blockchain, React, and Node.js**
