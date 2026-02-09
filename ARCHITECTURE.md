# 🏗️ System Architecture & Design

## Overview

The Blockchain Certificate Verification System is built on a three-tier architecture combining blockchain technology, distributed storage, and modern web technologies.

## Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend Layer                        │
│              (React + Ethers.js + MetaMask)             │
├─────────────────────────────────────────────────────────┤
│                    Backend Layer                         │
│           (Node.js + Express + Web3.js)                 │
├─────────────────────────────────────────────────────────┤
│                  Blockchain Layer                        │
│         (Ethereum/Polygon Smart Contract)               │
└─────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────┐
│              Decentralized Storage Layer                 │
│                      (IPFS)                             │
└─────────────────────────────────────────────────────────┘
```

## Component Breakdown

### 1. Frontend Layer (React Application)

**Components:**
- **App.js** - Main application container
  - Wallet connection management
  - Tab navigation
  - User authentication state
  
- **InstitutionPortal.js** - Certificate issuance interface
  - File upload
  - Form validation
  - Transaction signing
  - Status tracking
  
- **VerifierPortal.js** - Verification interface
  - File upload or hash input
  - Real-time verification
  - Result display
  
- **StudentPortal.js** - Student certificate access
  - Certificate lookup
  - Details display
  - IPFS download

**State Management:**
- React Hooks (useState, useEffect)
- Local component state
- No global state management needed

**Blockchain Integration:**
- Ethers.js for contract interaction
- MetaMask for transaction signing
- Event listening for real-time updates

### 2. Backend Layer (Node.js/Express)

**API Endpoints:**

```
POST /api/upload-certificate
├─ Receives certificate file
├─ Generates SHA-256 hash
├─ Uploads to IPFS
└─ Returns hash and IPFS CID

POST /api/issue-certificate
├─ Prepares transaction data
├─ Returns unsigned transaction
└─ Frontend signs with MetaMask

POST /api/verify-certificate
├─ Receives certificate file
├─ Generates hash
├─ Queries blockchain
└─ Returns verification result

POST /api/verify-by-hash
├─ Receives certificate hash
├─ Queries blockchain
└─ Returns certificate details

GET /api/check-authorization/:address
├─ Checks if address is authorized
└─ Returns boolean status
```

**Core Services:**

1. **Hash Service**
   - SHA-256 generation
   - Buffer handling
   - Hex conversion

2. **IPFS Service**
   - File upload
   - CID generation
   - Gateway URL construction

3. **Blockchain Service**
   - Contract interaction
   - Transaction preparation
   - Event monitoring

### 3. Blockchain Layer (Smart Contract)

**Smart Contract: CertificateVerification.sol**

**Data Structures:**
```solidity
struct Certificate {
    bytes32 certificateHash;    // SHA-256 hash
    string ipfsHash;            // IPFS CID
    address issuer;             // Institution address
    uint256 timestamp;          // Issue time
    string issuerName;          // Institution name
    string studentName;         // Student name
    string certificateId;       // Unique ID
    bool exists;                // Existence flag
}

mapping(bytes32 => Certificate) certificates;
mapping(address => bool) authorizedInstitutions;
```

**Access Control:**
- Owner: Deploy and manage authorizations
- Authorized Institutions: Issue certificates
- Public: Verify certificates

**Gas Optimization:**
- Minimal on-chain storage
- Efficient data structures
- Optimized functions

### 4. Storage Layer (IPFS)

**Storage Strategy:**
- Certificates stored on IPFS
- Only hashes on blockchain
- Content addressing
- Decentralized availability

**Access Methods:**
- Public gateways (ipfs.io)
- Infura gateway
- Local IPFS node
- Pinata pinning service

## Data Flow Diagrams

### Certificate Issuance Flow

```
┌──────────────┐
│ Institution  │
│   (Frontend) │
└──────┬───────┘
       │ 1. Upload certificate file
       ▼
┌──────────────┐
│   Backend    │
│   Server     │
└──────┬───────┘
       │ 2. Generate SHA-256 hash
       │ 3. Upload to IPFS
       ▼
┌──────────────┐
│     IPFS     │
│   Network    │
└──────┬───────┘
       │ 4. Return IPFS hash
       ▼
┌──────────────┐
│   Backend    │
│   (returns)  │
└──────┬───────┘
       │ 5. Send hash + IPFS CID
       ▼
┌──────────────┐
│ Institution  │
│   Frontend   │
└──────┬───────┘
       │ 6. Sign transaction
       ▼
┌──────────────┐
│   MetaMask   │
│   Wallet     │
└──────┬───────┘
       │ 7. Submit to blockchain
       ▼
┌──────────────┐
│  Blockchain  │
│ Smart Contract│
└──────┬───────┘
       │ 8. Store hash + metadata
       │ 9. Emit event
       ▼
┌──────────────┐
│ Certificate  │
│   Issued ✓   │
└──────────────┘
```

### Certificate Verification Flow

```
┌──────────────┐
│   Verifier   │
│  (Frontend)  │
└──────┬───────┘
       │ 1. Upload certificate
       ▼
┌──────────────┐
│   Backend    │
│   Server     │
└──────┬───────┘
       │ 2. Generate SHA-256 hash
       ▼
┌──────────────┐
│  Blockchain  │
│ Smart Contract│
└──────┬───────┘
       │ 3. Query with hash
       ▼
┌──────────────┐
│ Certificate  │
│   Record     │
└──────┬───────┘
       │ 4. Return data (if exists)
       ▼
┌──────────────┐
│   Backend    │
│  (formats)   │
└──────┬───────┘
       │ 5. Send result
       ▼
┌──────────────┐
│   Verifier   │
│  Frontend    │
└──────┬───────┘
       │ 6. Display result
       ▼
┌──────────────┐
│   ✓ Valid    │
│   ✗ Invalid  │
└──────────────┘
```

## Security Architecture

### Layer-by-Layer Security

**Frontend Security:**
- Input validation
- XSS prevention
- CSRF protection
- Secure wallet integration

**Backend Security:**
- API rate limiting
- File size validation
- MIME type checking
- Environment variable protection

**Blockchain Security:**
- Access control (RBAC)
- Reentrancy protection
- Integer overflow protection
- Gas limit considerations

**Cryptographic Security:**
- SHA-256 hashing
- Digital signatures
- Immutable records
- Tamper detection

## Scalability Considerations

### Current Limitations
- Single blockchain network
- Sequential transactions
- Limited batch operations

### Scaling Solutions

**Layer 2 Solutions:**
- Polygon (already supported)
- Optimism for Ethereum
- zkSync for privacy

**Batch Processing:**
- Multiple certificate issuance
- Merkle tree verification
- Aggregated proofs

**Database Layer:**
- Off-chain indexing
- GraphQL subgraphs
- Quick lookup cache

## Network Architecture

### Supported Networks

**Development:**
- Localhost/Ganache
- No gas costs
- Fast transactions

**Testnet:**
- Polygon Mumbai
- Ethereum Sepolia
- Free test tokens
- Public explorers

**Mainnet:**
- Polygon Mainnet (recommended)
- Ethereum Mainnet
- Real gas costs
- Production ready

### Network Selection Criteria

| Network | Speed | Cost | Security | Use Case |
|---------|-------|------|----------|----------|
| Polygon | Fast (2s) | Very Low ($0.01) | High | Production |
| Ethereum | Medium (15s) | High ($10+) | Very High | High-value |
| Mumbai | Fast (2s) | Free | Medium | Testing |

## Integration Points

### External Services

1. **IPFS/Infura**
   - Certificate storage
   - Content addressing
   - Gateway access

2. **Alchemy/Infura RPC**
   - Blockchain connection
   - Transaction broadcast
   - Event monitoring

3. **MetaMask**
   - User authentication
   - Transaction signing
   - Network switching

4. **Block Explorers**
   - Transaction verification
   - Contract verification
   - Network status

## Performance Metrics

### Transaction Times
- Local: <1 second
- Mumbai: 2-5 seconds
- Polygon: 2-3 seconds
- Ethereum: 15-30 seconds

### Gas Costs (Polygon)
- Deploy contract: ~2M gas (~$0.10)
- Issue certificate: ~150K gas (~$0.01)
- Verify certificate: 0 gas (read-only)

### Storage Costs
- On-chain: 32 bytes per hash
- IPFS: Variable, typically pinned
- Backend: Minimal (temporary)

## Monitoring & Logging

### Application Logs
```javascript
// Backend logging
console.log('[INFO] Certificate uploaded:', hash);
console.log('[ERROR] IPFS upload failed:', error);

// Frontend logging
console.log('[WALLET] Connected:', address);
console.log('[TX] Transaction hash:', txHash);
```

### Blockchain Events
```solidity
event CertificateIssued(
    bytes32 indexed certificateHash,
    string ipfsHash,
    address indexed issuer,
    string studentName,
    string certificateId,
    uint256 timestamp
);
```

### Monitoring Tools
- Alchemy Dashboard
- Etherscan/Polygonscan
- IPFS pin status
- Application logs

## Disaster Recovery

### Backup Strategy
1. **Smart Contract**: Immutable, no backup needed
2. **IPFS Files**: Pin to multiple services
3. **Private Keys**: Secure offline storage
4. **Configuration**: Version control

### Recovery Procedures
1. Redeploy from source code
2. Restore IPFS pins
3. Re-authorize institutions
4. Update configuration

## Future Architecture Enhancements

### Planned Improvements
1. **Microservices**: Separate services for each function
2. **Load Balancing**: Multiple backend instances
3. **Caching Layer**: Redis for frequent queries
4. **CDN**: Static asset delivery
5. **WebSocket**: Real-time updates
6. **GraphQL**: Flexible data queries
7. **Mobile App**: React Native version
8. **API Gateway**: Centralized API management

### Advanced Features
1. **Multi-chain**: Support multiple blockchains
2. **Zero-knowledge**: Privacy-preserving verification
3. **Oracle Integration**: External data validation
4. **DAO Governance**: Decentralized management
5. **NFT Certificates**: Token-based credentials

## Conclusion

This architecture provides a solid foundation for a secure, scalable, and decentralized certificate verification system. The modular design allows for easy updates and enhancements while maintaining security and reliability.
