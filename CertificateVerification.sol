// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CertificateVerification
 * @dev Blockchain-based certificate verification system with RBAC
 */
contract CertificateVerification {
    
    // Struct to store certificate details
    struct Certificate {
        bytes32 certificateHash;
        string ipfsHash;
        address issuer;
        uint256 timestamp;
        string issuerName;
        string studentName;
        string certificateId;
        bool exists;
    }
    
    // Mapping from certificate hash to certificate details
    mapping(bytes32 => Certificate) public certificates;
    
    // Mapping to track authorized institutions
    mapping(address => bool) public authorizedInstitutions;
    mapping(address => string) public institutionNames;
    
    // Contract owner
    address public owner;
    
    // Events
    event CertificateIssued(
        bytes32 indexed certificateHash,
        string ipfsHash,
        address indexed issuer,
        string studentName,
        string certificateId,
        uint256 timestamp
    );
    
    event InstitutionAuthorized(address indexed institution, string name);
    event InstitutionRevoked(address indexed institution);
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can perform this action");
        _;
    }
    
    modifier onlyAuthorized() {
        require(
            authorizedInstitutions[msg.sender] || msg.sender == owner,
            "Only authorized institutions can issue certificates"
        );
        _;
    }
    
    constructor() {
        owner = msg.sender;
        authorizedInstitutions[msg.sender] = true;
        institutionNames[msg.sender] = "System Administrator";
    }
    
    /**
     * @dev Authorize a new institution to issue certificates
     * @param institution Address of the institution
     * @param name Name of the institution
     */
    function authorizeInstitution(address institution, string memory name) 
        public 
        onlyOwner 
    {
        require(institution != address(0), "Invalid address");
        require(!authorizedInstitutions[institution], "Institution already authorized");
        
        authorizedInstitutions[institution] = true;
        institutionNames[institution] = name;
        
        emit InstitutionAuthorized(institution, name);
    }
    
    /**
     * @dev Revoke institution's authorization
     * @param institution Address of the institution
     */
    function revokeInstitution(address institution) 
        public 
        onlyOwner 
    {
        require(authorizedInstitutions[institution], "Institution not authorized");
        
        authorizedInstitutions[institution] = false;
        
        emit InstitutionRevoked(institution);
    }
    
    /**
     * @dev Issue a new certificate
     * @param certificateHash SHA-256 hash of the certificate
     * @param ipfsHash IPFS hash where certificate is stored
     * @param studentName Name of the student
     * @param certificateId Unique certificate identifier
     */
    function issueCertificate(
        bytes32 certificateHash,
        string memory ipfsHash,
        string memory studentName,
        string memory certificateId
    ) 
        public 
        onlyAuthorized 
    {
        require(!certificates[certificateHash].exists, "Certificate already exists");
        require(bytes(ipfsHash).length > 0, "IPFS hash required");
        require(bytes(studentName).length > 0, "Student name required");
        require(bytes(certificateId).length > 0, "Certificate ID required");
        
        certificates[certificateHash] = Certificate({
            certificateHash: certificateHash,
            ipfsHash: ipfsHash,
            issuer: msg.sender,
            timestamp: block.timestamp,
            issuerName: institutionNames[msg.sender],
            studentName: studentName,
            certificateId: certificateId,
            exists: true
        });
        
        emit CertificateIssued(
            certificateHash,
            ipfsHash,
            msg.sender,
            studentName,
            certificateId,
            block.timestamp
        );
    }
    
    /**
     * @dev Verify a certificate by its hash
     * @param certificateHash SHA-256 hash of the certificate to verify
     * @return exists Whether the certificate exists
     * @return ipfsHash IPFS hash of the certificate
     * @return issuer Address of the issuing institution
     * @return issuerName Name of the issuing institution
     * @return studentName Name of the student
     * @return certificateId Certificate identifier
     * @return timestamp When the certificate was issued
     */
    function verifyCertificate(bytes32 certificateHash)
        public
        view
        returns (
            bool exists,
            string memory ipfsHash,
            address issuer,
            string memory issuerName,
            string memory studentName,
            string memory certificateId,
            uint256 timestamp
        )
    {
        Certificate memory cert = certificates[certificateHash];
        return (
            cert.exists,
            cert.ipfsHash,
            cert.issuer,
            cert.issuerName,
            cert.studentName,
            cert.certificateId,
            cert.timestamp
        );
    }
    
    /**
     * @dev Check if an address is an authorized institution
     * @param institution Address to check
     * @return bool Authorization status
     */
    function isAuthorizedInstitution(address institution) 
        public 
        view 
        returns (bool) 
    {
        return authorizedInstitutions[institution];
    }
    
    /**
     * @dev Get institution name
     * @param institution Address of the institution
     * @return string Name of the institution
     */
    function getInstitutionName(address institution) 
        public 
        view 
        returns (string memory) 
    {
        return institutionNames[institution];
    }
}
