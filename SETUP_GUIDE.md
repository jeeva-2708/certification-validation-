# 🚀 Quick Start Guide

## Step-by-Step Installation

### 1. Prerequisites Check

Before you begin, ensure you have:
- ✅ Node.js (v16+): `node --version`
- ✅ npm or yarn: `npm --version`
- ✅ MetaMask browser extension installed
- ✅ Git: `git --version`

### 2. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd blockchain-certificate-system

# Install deployment dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 3. Get API Keys

#### IPFS (Choose one option)

**Option A: Infura IPFS**
1. Sign up at https://infura.io/
2. Create new project → Select IPFS
3. Note your Project ID and Project Secret
4. Create base64 auth:
   ```bash
   echo -n "PROJECT_ID:PROJECT_SECRET" | base64
   ```
5. Save this for backend .env

**Option B: Local IPFS**
```bash
# Install IPFS Desktop
# Download from https://docs.ipfs.io/install/ipfs-desktop/

# Or install CLI
npm install -g ipfs

# Initialize and start
ipfs init
ipfs daemon
```

#### Blockchain RPC (Choose one option)

**Option A: Alchemy (Recommended)**
1. Sign up at https://www.alchemy.com/
2. Create new app
3. Select network (Polygon Mumbai for testing)
4. Copy HTTP URL

**Option B: Infura**
1. Sign up at https://infura.io/
2. Create new project → Select network
3. Copy project endpoint

**Option C: Public RPCs**
- Polygon Mumbai: `https://rpc-mumbai.maticvigil.com`
- Polygon Mainnet: `https://polygon-rpc.com`

### 4. Deploy Smart Contract

#### Option A: Using Remix IDE (Easiest)

1. Open https://remix.ethereum.org/
2. Create new file: `CertificateVerification.sol`
3. Copy contract code from `contracts/CertificateVerification.sol`
4. Select compiler version 0.8.19
5. Click "Compile"
6. Go to "Deploy & Run Transactions"
7. Select "Injected Provider - MetaMask"
8. Connect MetaMask to Polygon Mumbai testnet
9. Click "Deploy"
10. Approve transaction in MetaMask
11. Copy deployed contract address

#### Option B: Using Hardhat (Advanced)

```bash
# In project root
cp .env.example .env
# Edit .env and add your PRIVATE_KEY

# Compile contracts
npm run compile

# Deploy to Mumbai testnet
npm run deploy:mumbai

# Contract address will be displayed
```

### 5. Configure Environment Variables

#### Backend Configuration
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
BLOCKCHAIN_RPC=https://polygon-mumbai.g.alchemy.com/v2/YOUR_KEY
CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT_ADDRESS
IPFS_AUTH=Basic YOUR_BASE64_IPFS_AUTH
```

#### Frontend Configuration
```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000
REACT_APP_CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT_ADDRESS
REACT_APP_CHAIN_ID=80001
```

### 6. Get Test Tokens (For Mumbai Testnet)

You need MATIC tokens to pay for gas:

1. Visit https://faucet.polygon.technology/
2. Connect your MetaMask wallet
3. Select Mumbai network
4. Request tokens
5. Wait 1-2 minutes for tokens to arrive

Alternative faucet: https://mumbaifaucet.com/

### 7. Authorize Your Institution Account

After deploying, you need to authorize institution addresses:

#### Using Remix:
1. In Remix, go to deployed contract
2. Find `authorizeInstitution` function
3. Enter:
   - `institution`: Your MetaMask address
   - `name`: Your institution name (e.g., "MIT")
4. Click "transact"
5. Approve in MetaMask

#### Using ethers.js script:
```javascript
// authorize-institution.js
const { ethers } = require("ethers");

async function authorize() {
  const provider = new ethers.providers.JsonRpcProvider("YOUR_RPC_URL");
  const wallet = new ethers.Wallet("YOUR_PRIVATE_KEY", provider);
  
  const contract = new ethers.Contract(
    "CONTRACT_ADDRESS",
    ["function authorizeInstitution(address,string)"],
    wallet
  );
  
  const tx = await contract.authorizeInstitution(
    "INSTITUTION_ADDRESS",
    "Institution Name"
  );
  
  await tx.wait();
  console.log("Authorized!");
}

authorize();
```

### 8. Start the Application

Open two terminal windows:

**Terminal 1 - Backend:**
```bash
cd backend
npm start
# Server runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
# Opens browser at http://localhost:3000
```

### 9. Test the System

1. **Connect MetaMask**
   - Click "Connect Wallet" button
   - Approve connection in MetaMask
   - Ensure you're on Mumbai testnet

2. **Issue a Test Certificate**
   - Go to Institution Portal
   - Fill in student name: "Test Student"
   - Certificate ID: "TEST-001"
   - Upload a PDF or image file
   - Click "Issue Certificate"
   - Approve transaction in MetaMask
   - Wait for confirmation
   - Save the certificate hash displayed

3. **Verify the Certificate**
   - Go to Verifier Portal
   - Upload the same file OR enter the hash
   - Click "Verify Certificate"
   - Should show as "Authentic"

4. **Student Portal Test**
   - Go to Student Portal
   - Enter the certificate hash
   - View certificate details
   - Click "Download from IPFS"

## 🔧 Troubleshooting

### MetaMask Not Connecting
```bash
# Check if MetaMask is installed
window.ethereum

# Switch to correct network
# Click MetaMask → Networks → Add Network
# Enter Mumbai testnet details
```

### Transaction Fails
- Check you have enough MATIC for gas
- Verify contract address is correct
- Ensure you're on the right network
- Try increasing gas limit

### IPFS Upload Fails
- Verify IPFS auth credentials
- Check file size (max 10MB)
- Try alternative IPFS gateway
- Check IPFS service status

### Backend API Errors
```bash
# Check backend is running
curl http://localhost:5000/api/health

# Check logs
cd backend
npm start

# Common issues:
# - Wrong RPC URL
# - Incorrect contract address
# - IPFS auth not configured
```

### Contract Interaction Errors
```bash
# Verify contract is deployed
# Check on block explorer:
# Mumbai: https://mumbai.polygonscan.com/
# Search for your contract address

# Test contract connection
const contract = new ethers.Contract(address, abi, provider);
const owner = await contract.owner();
console.log("Contract owner:", owner);
```

## 🎯 Network Switching Guide

### Switch to Polygon Mainnet

1. **Update .env files:**
```env
# Backend
BLOCKCHAIN_RPC=https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY
CONTRACT_ADDRESS=YOUR_MAINNET_CONTRACT_ADDRESS

# Frontend
REACT_APP_CONTRACT_ADDRESS=YOUR_MAINNET_CONTRACT_ADDRESS
REACT_APP_CHAIN_ID=137
```

2. **Add Polygon Mainnet to MetaMask:**
- Network Name: Polygon Mainnet
- RPC URL: https://polygon-rpc.com
- Chain ID: 137
- Currency Symbol: MATIC
- Block Explorer: https://polygonscan.com/

3. **Get MATIC tokens:**
- Buy from exchange (Coinbase, Binance)
- Bridge from Ethereum using https://wallet.polygon.technology/

4. **Deploy contract to mainnet:**
```bash
npm run deploy:polygon
```

## 📚 Additional Resources

- [Solidity Documentation](https://docs.soliditylang.org/)
- [Ethers.js Documentation](https://docs.ethers.io/)
- [React Documentation](https://react.dev/)
- [IPFS Documentation](https://docs.ipfs.io/)
- [Polygon Documentation](https://docs.polygon.technology/)
- [MetaMask Documentation](https://docs.metamask.io/)

## 🆘 Getting Help

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review README.md for detailed information
3. Check backend/frontend console logs
4. Verify all environment variables are set
5. Ensure you're on the correct network
6. Open an issue on GitHub with:
   - Error message
   - Steps to reproduce
   - Console logs
   - Network being used

## ✅ Success Checklist

Before considering setup complete:

- [ ] Smart contract deployed and verified
- [ ] Backend server running without errors
- [ ] Frontend loading at http://localhost:3000
- [ ] MetaMask connecting successfully
- [ ] Institution address authorized
- [ ] Test certificate issued successfully
- [ ] Certificate verified as authentic
- [ ] Student portal showing certificate details
- [ ] IPFS download working

Congratulations! Your blockchain certificate verification system is ready! 🎉
