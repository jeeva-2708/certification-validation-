# 🧪 Testing Guide & Demo Script

## Testing Strategy

This guide covers unit tests, integration tests, and end-to-end testing scenarios for the Certificate Verification System.

## Pre-Test Setup

### Requirements
```bash
# Install testing dependencies
cd backend
npm install --save-dev mocha chai supertest

cd ../frontend
npm install --save-dev @testing-library/react @testing-library/jest-dom
```

### Test Environment Setup
```bash
# Copy test environment
cp .env.example .env.test

# Use test network (Mumbai or local)
BLOCKCHAIN_RPC=http://localhost:8545
CONTRACT_ADDRESS=0x_test_contract_address
```

## Smart Contract Testing

### Test File: `test/CertificateVerification.test.js`

```javascript
const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("CertificateVerification", function () {
  let certificateContract;
  let owner;
  let institution;
  let student;

  beforeEach(async function () {
    [owner, institution, student] = await ethers.getSigners();
    
    const CertificateVerification = await ethers.getContractFactory("CertificateVerification");
    certificateContract = await CertificateVerification.deploy();
    await certificateContract.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await certificateContract.owner()).to.equal(owner.address);
    });

    it("Should authorize owner by default", async function () {
      expect(await certificateContract.isAuthorizedInstitution(owner.address)).to.equal(true);
    });
  });

  describe("Authorization", function () {
    it("Should authorize new institution", async function () {
      await certificateContract.authorizeInstitution(institution.address, "Test University");
      expect(await certificateContract.isAuthorizedInstitution(institution.address)).to.equal(true);
    });

    it("Should revert if non-owner tries to authorize", async function () {
      await expect(
        certificateContract.connect(institution).authorizeInstitution(student.address, "Test")
      ).to.be.revertedWith("Only owner can perform this action");
    });

    it("Should revoke institution authorization", async function () {
      await certificateContract.authorizeInstitution(institution.address, "Test University");
      await certificateContract.revokeInstitution(institution.address);
      expect(await certificateContract.isAuthorizedInstitution(institution.address)).to.equal(false);
    });
  });

  describe("Certificate Issuance", function () {
    const certHash = ethers.utils.formatBytes32String("test-hash");
    const ipfsHash = "QmTest123";
    const studentName = "John Doe";
    const certId = "CERT-2024-001";

    beforeEach(async function () {
      await certificateContract.authorizeInstitution(institution.address, "Test University");
    });

    it("Should issue certificate", async function () {
      await expect(
        certificateContract.connect(institution).issueCertificate(
          certHash,
          ipfsHash,
          studentName,
          certId
        )
      ).to.emit(certificateContract, "CertificateIssued");
    });

    it("Should store certificate data correctly", async function () {
      await certificateContract.connect(institution).issueCertificate(
        certHash,
        ipfsHash,
        studentName,
        certId
      );

      const cert = await certificateContract.verifyCertificate(certHash);
      expect(cert.exists).to.equal(true);
      expect(cert.studentName).to.equal(studentName);
      expect(cert.certificateId).to.equal(certId);
      expect(cert.issuer).to.equal(institution.address);
    });

    it("Should revert if unauthorized tries to issue", async function () {
      await expect(
        certificateContract.connect(student).issueCertificate(
          certHash,
          ipfsHash,
          studentName,
          certId
        )
      ).to.be.revertedWith("Only authorized institutions can issue certificates");
    });

    it("Should revert on duplicate certificate", async function () {
      await certificateContract.connect(institution).issueCertificate(
        certHash,
        ipfsHash,
        studentName,
        certId
      );

      await expect(
        certificateContract.connect(institution).issueCertificate(
          certHash,
          ipfsHash,
          studentName,
          certId
        )
      ).to.be.revertedWith("Certificate already exists");
    });
  });

  describe("Certificate Verification", function () {
    const certHash = ethers.utils.formatBytes32String("test-hash");
    const ipfsHash = "QmTest123";
    const studentName = "John Doe";
    const certId = "CERT-2024-001";

    beforeEach(async function () {
      await certificateContract.authorizeInstitution(institution.address, "Test University");
      await certificateContract.connect(institution).issueCertificate(
        certHash,
        ipfsHash,
        studentName,
        certId
      );
    });

    it("Should verify existing certificate", async function () {
      const cert = await certificateContract.verifyCertificate(certHash);
      expect(cert.exists).to.equal(true);
    });

    it("Should return false for non-existent certificate", async function () {
      const fakeCertHash = ethers.utils.formatBytes32String("fake-hash");
      const cert = await certificateContract.verifyCertificate(fakeCertHash);
      expect(cert.exists).to.equal(false);
    });

    it("Should allow anyone to verify", async function () {
      const cert = await certificateContract.connect(student).verifyCertificate(certHash);
      expect(cert.exists).to.equal(true);
    });
  });
});

// Run tests: npx hardhat test
```

## Backend API Testing

### Test File: `backend/test/api.test.js`

```javascript
const request = require('supertest');
const { expect } = require('chai');
const app = require('../server');

describe('API Endpoints', function() {
  
  describe('GET /api/health', function() {
    it('should return health status', async function() {
      const res = await request(app)
        .get('/api/health')
        .expect(200);
      
      expect(res.body).to.have.property('status', 'OK');
      expect(res.body).to.have.property('message');
    });
  });

  describe('POST /api/upload-certificate', function() {
    it('should upload certificate and return hash', async function() {
      const res = await request(app)
        .post('/api/upload-certificate')
        .attach('certificate', 'test/fixtures/test-cert.pdf')
        .expect(200);
      
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('certificateHash');
      expect(res.body).to.have.property('ipfsHash');
      expect(res.body.certificateHash).to.have.length(64);
    });

    it('should reject request without file', async function() {
      await request(app)
        .post('/api/upload-certificate')
        .expect(400);
    });

    it('should reject oversized files', async function() {
      // Test with 11MB file (over 10MB limit)
      // Implementation depends on test file creation
    });
  });

  describe('POST /api/verify-certificate', function() {
    it('should verify authentic certificate', async function() {
      // First upload a certificate
      const uploadRes = await request(app)
        .post('/api/upload-certificate')
        .attach('certificate', 'test/fixtures/test-cert.pdf');
      
      // Then verify it
      const verifyRes = await request(app)
        .post('/api/verify-certificate')
        .attach('certificate', 'test/fixtures/test-cert.pdf')
        .expect(200);
      
      expect(verifyRes.body).to.have.property('verified');
      expect(verifyRes.body).to.have.property('authentic');
    });

    it('should detect forged certificate', async function() {
      const res = await request(app)
        .post('/api/verify-certificate')
        .attach('certificate', 'test/fixtures/fake-cert.pdf')
        .expect(200);
      
      expect(res.body.verified).to.equal(false);
    });
  });

  describe('POST /api/verify-by-hash', function() {
    it('should verify by certificate hash', async function() {
      const validHash = 'a'.repeat(64); // 64 char hex
      
      const res = await request(app)
        .post('/api/verify-by-hash')
        .send({ certificateHash: validHash })
        .expect(200);
      
      expect(res.body).to.have.property('verified');
    });

    it('should reject invalid hash format', async function() {
      await request(app)
        .post('/api/verify-by-hash')
        .send({ certificateHash: 'invalid' })
        .expect(400);
    });
  });
});

// Run tests: npm test
```

## Frontend Component Testing

### Test File: `frontend/src/components/VerifierPortal.test.js`

```javascript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import VerifierPortal from './VerifierPortal';

describe('VerifierPortal', () => {
  const mockApiUrl = 'http://localhost:5000';
  const mockContract = {
    verifyCertificate: jest.fn()
  };

  test('renders verification portal', () => {
    render(<VerifierPortal apiUrl={mockApiUrl} contract={mockContract} />);
    expect(screen.getByText(/Certificate Verification/i)).toBeInTheDocument();
  });

  test('switches between file and hash mode', () => {
    render(<VerifierPortal apiUrl={mockApiUrl} contract={mockContract} />);
    
    const hashButton = screen.getByText(/Verify by Hash/i);
    fireEvent.click(hashButton);
    
    expect(screen.getByPlaceholderText(/Enter SHA-256 hash/i)).toBeInTheDocument();
  });

  test('uploads and verifies certificate', async () => {
    render(<VerifierPortal apiUrl={mockApiUrl} contract={mockContract} />);
    
    const file = new File(['test'], 'test-cert.pdf', { type: 'application/pdf' });
    const input = screen.getByLabelText(/Upload Certificate/i);
    
    fireEvent.change(input, { target: { files: [file] } });
    
    await waitFor(() => {
      expect(screen.getByText('test-cert.pdf')).toBeInTheDocument();
    });
  });

  test('displays verification result', async () => {
    // Mock successful verification
    // Test result display
  });
});

// Run tests: npm test
```

## Integration Testing

### End-to-End Test Scenarios

#### Scenario 1: Complete Certificate Lifecycle

```javascript
// E2E Test: Issue and Verify Certificate
describe('Complete Certificate Lifecycle', function() {
  it('should issue and verify certificate successfully', async function() {
    // 1. Institution issues certificate
    const issueResponse = await fetch('http://localhost:5000/api/upload-certificate', {
      method: 'POST',
      body: formData
    });
    const { certificateHash } = await issueResponse.json();

    // 2. Store on blockchain
    const tx = await contract.issueCertificate(
      certificateHash,
      ipfsHash,
      'Test Student',
      'TEST-001'
    );
    await tx.wait();

    // 3. Verify certificate
    const verifyResponse = await fetch('http://localhost:5000/api/verify-by-hash', {
      method: 'POST',
      body: JSON.stringify({ certificateHash }),
      headers: { 'Content-Type': 'application/json' }
    });
    const result = await verifyResponse.json();

    expect(result.verified).to.equal(true);
    expect(result.authentic).to.equal(true);
  });
});
```

## Demo Script

### Preparation

1. **Start all services**
```bash
# Terminal 1: Backend
cd backend && npm start

# Terminal 2: Frontend
cd frontend && npm start

# Terminal 3: Local blockchain (if testing)
npx hardhat node
```

2. **Prepare test materials**
- Sample certificate PDF
- Sample image (JPG/PNG)
- Student information
- MetaMask wallet with test tokens

### Demo Flow

#### Part 1: System Overview (2 minutes)

**Script:**
"Welcome to the Blockchain Certificate Verification System. This system uses three key technologies:
1. SHA-256 cryptographic hashing for tamper detection
2. Blockchain for immutable record storage
3. IPFS for decentralized file storage

Let me show you how it works with a live demonstration."

#### Part 2: Institution Portal - Issuing Certificate (3 minutes)

**Script:**
"First, let's issue a certificate as an authorized institution.

1. I'll connect my MetaMask wallet [Click Connect Wallet]
2. Notice I'm authorized - see the green checkmark
3. Navigate to Institution Portal
4. Fill in student details:
   - Name: 'Alice Johnson'
   - Certificate ID: 'MIT-CS-2024-001'
5. Upload the certificate file [Select test-cert.pdf]
6. Click 'Issue Certificate'

Now watch what happens:
- System generates SHA-256 hash of the file
- Uploads certificate to IPFS
- Sends transaction to blockchain
- MetaMask pops up for approval [Approve]
- Waiting for confirmation...
- Success! Certificate issued.

Note the certificate hash - this is the unique fingerprint."

#### Part 3: Verifier Portal - Checking Authenticity (2 minutes)

**Script:**
"Now let's verify this certificate as a third party. Anyone can do this - no account needed.

1. Go to Verifier Portal
2. I'll upload the same certificate file
3. Click 'Verify Certificate'

Results show:
- ✓ Certificate is AUTHENTIC
- Issued by: MIT (0x123...)
- Student: Alice Johnson
- Issue date: Today
- Certificate ID: MIT-CS-2024-001

All this data is permanently stored on blockchain."

#### Part 4: Tampering Detection (2 minutes)

**Script:**
"Let's see what happens if someone tries to forge this certificate.

1. I'll edit the certificate - change student name
2. Upload the modified certificate
3. Click 'Verify Certificate'

Results show:
- ✗ Certificate NOT FOUND
- Hash doesn't match blockchain records
- Warning: This may be forged

Even one pixel change creates a completely different hash - that's the power of SHA-256."

#### Part 5: Student Portal - Accessing Certificate (2 minutes)

**Script:**
"Finally, let's see how students access their certificates.

1. Navigate to Student Portal
2. Enter the certificate hash (students receive this)
3. Click 'Find My Certificate'

Student can now:
- View all certificate details
- Download from IPFS
- Share hash for verification
- Copy hash to clipboard"

### Quick Demo Checklist

- [ ] All services running
- [ ] MetaMask connected
- [ ] Test tokens available
- [ ] Sample certificates ready
- [ ] Institution authorized
- [ ] Network is working
- [ ] Browser console clear

### Troubleshooting During Demo

**If transaction fails:**
"Sometimes blockchain can be busy. Let me try again with higher gas."

**If IPFS is slow:**
"IPFS uses distributed network, so upload time varies. In production, we'd use pinning services."

**If MetaMask disconnects:**
"Let me reconnect the wallet - this can happen after network switches."

## Performance Testing

### Load Testing Script

```javascript
// test/load-test.js
const axios = require('axios');

async function loadTest() {
  const requests = 100;
  const concurrent = 10;
  
  console.log(`Starting load test: ${requests} requests, ${concurrent} concurrent`);
  
  const start = Date.now();
  const promises = [];
  
  for (let i = 0; i < requests; i++) {
    promises.push(
      axios.get('http://localhost:5000/api/health')
    );
    
    if (promises.length === concurrent) {
      await Promise.all(promises);
      promises.length = 0;
    }
  }
  
  if (promises.length > 0) {
    await Promise.all(promises);
  }
  
  const duration = Date.now() - start;
  const rps = (requests / duration * 1000).toFixed(2);
  
  console.log(`Completed in ${duration}ms`);
  console.log(`${rps} requests/second`);
}

loadTest();
```

### Benchmark Results

Expected performance metrics:
- API response time: <100ms
- Hash generation: <50ms
- IPFS upload: 1-3 seconds
- Blockchain transaction: 2-30 seconds (network dependent)
- Verification: <500ms

## Security Testing

### Penetration Testing Checklist

- [ ] SQL injection attempts
- [ ] XSS attack vectors
- [ ] CSRF protection
- [ ] File upload validation
- [ ] Rate limiting
- [ ] Authorization bypass attempts
- [ ] Smart contract reentrancy
- [ ] Integer overflow/underflow
- [ ] Access control verification

### Security Test Commands

```bash
# Test file upload limits
curl -X POST http://localhost:5000/api/upload-certificate \
  -F "certificate=@large-file.pdf"

# Test API without authorization
curl -X POST http://localhost:5000/api/issue-certificate \
  -H "Content-Type: application/json" \
  -d '{"certificateHash":"test"}'

# Test rate limiting
for i in {1..1000}; do
  curl http://localhost:5000/api/health &
done
```

## Conclusion

Comprehensive testing ensures system reliability, security, and performance. Regular testing should be integrated into the development workflow using CI/CD pipelines.

Run all tests before deployment:
```bash
npm run test:all
```
