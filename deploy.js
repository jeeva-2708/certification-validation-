const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting deployment...\n");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  const balance = await deployer.getBalance();
  console.log("💰 Account balance:", hre.ethers.utils.formatEther(balance), "ETH\n");

  // Deploy the CertificateVerification contract
  console.log("📄 Deploying CertificateVerification contract...");
  const CertificateVerification = await hre.ethers.getContractFactory("CertificateVerification");
  const certificate = await CertificateVerification.deploy();

  await certificate.deployed();

  console.log("✅ CertificateVerification deployed to:", certificate.address);
  console.log("🔗 Network:", hre.network.name);
  console.log("⛓️  Chain ID:", hre.network.config.chainId);
  
  // Display deployment summary
  console.log("\n" + "=".repeat(60));
  console.log("📋 DEPLOYMENT SUMMARY");
  console.log("=".repeat(60));
  console.log("Contract Address:", certificate.address);
  console.log("Deployer Address:", deployer.address);
  console.log("Network:", hre.network.name);
  console.log("Chain ID:", hre.network.config.chainId);
  console.log("=".repeat(60) + "\n");

  // Save deployment info
  console.log("💾 Saving deployment information...");
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    contractAddress: certificate.address,
    deployer: deployer.address,
    deploymentDate: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };

  fs.writeFileSync(
    `deployment-${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log(`✅ Deployment info saved to deployment-${hre.network.name}.json\n`);

  // Instructions
  console.log("📌 NEXT STEPS:");
  console.log("1. Update backend/.env with:");
  console.log(`   CONTRACT_ADDRESS=${certificate.address}`);
  console.log("2. Update frontend/.env with:");
  console.log(`   REACT_APP_CONTRACT_ADDRESS=${certificate.address}`);
  console.log("3. Authorize institutions using the contract owner account");
  console.log("4. Start the backend and frontend servers\n");

  // Wait for block confirmations
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("⏳ Waiting for block confirmations...");
    await certificate.deployTransaction.wait(5);
    console.log("✅ Confirmed!\n");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:");
    console.error(error);
    process.exit(1);
  });
