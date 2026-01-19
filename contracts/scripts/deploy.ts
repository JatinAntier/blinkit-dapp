import { ethers } from "hardhat";

async function main() {
    console.log("Starting deployment...");

    // Get deployer account
    const [deployer] = await ethers.getSigners();
    console.log("Deploying contracts with account:", deployer.address);

    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("Account balance:", ethers.formatEther(balance), "ETH");

    // Deployment parameters
    const ADMIN_METADATA = "data:application/json;base64,eyJuYW1lIjoiTWFpbiBTdG9yZSIsImRlc2NyaXB0aW9uIjoiRGVjZW50cmFsaXplZCBTdG9yZSIsImxvZ28iOiIiLCJjYXRlZ29yaWVzIjpbIkdyb2NlcmllcyJdfQ==";
    const PLATFORM_FEE_PERCENTAGE = 250; // 2.5%

    // Deploy VendorRegistry
    console.log("\nDeploying VendorRegistry...");
    const VendorRegistry = await ethers.getContractFactory("VendorRegistry");
    const vendorRegistry = await VendorRegistry.deploy(ADMIN_METADATA);
    await vendorRegistry.waitForDeployment();
    const vendorRegistryAddress = await vendorRegistry.getAddress();
    console.log("VendorRegistry deployed to:", vendorRegistryAddress);

    // Deploy ProductRegistry
    console.log("\nDeploying ProductRegistry...");
    const ProductRegistry = await ethers.getContractFactory("ProductRegistry");
    const productRegistry = await ProductRegistry.deploy(vendorRegistryAddress);
    await productRegistry.waitForDeployment();
    const productRegistryAddress = await productRegistry.getAddress();
    console.log("ProductRegistry deployed to:", productRegistryAddress);

    // Deploy PlatformTreasury
    console.log("\nDeploying PlatformTreasury...");
    const PlatformTreasury = await ethers.getContractFactory("PlatformTreasury");
    const platformTreasury = await PlatformTreasury.deploy();
    await platformTreasury.waitForDeployment();
    const platformTreasuryAddress = await platformTreasury.getAddress();
    console.log("PlatformTreasury deployed to:", platformTreasuryAddress);

    // Deploy OrderManager
    console.log("\nDeploying OrderManager...");
    const OrderManager = await ethers.getContractFactory("OrderManager");
    const orderManager = await OrderManager.deploy(
        vendorRegistryAddress,
        productRegistryAddress,
        platformTreasuryAddress,
        PLATFORM_FEE_PERCENTAGE
    );
    await orderManager.waitForDeployment();
    const orderManagerAddress = await orderManager.getAddress();
    console.log("OrderManager deployed to:", orderManagerAddress);

    // Set OrderManager as owner of ProductRegistry for stock management
    console.log("\nTransferring ProductRegistry ownership to OrderManager...");
    await productRegistry.transferOwnership(orderManagerAddress);
    console.log("ProductRegistry ownership transferred");

    // Set OrderManager as authorized to update vendor stats
    console.log("\nTransferring VendorRegistry ownership to OrderManager...");
    await vendorRegistry.transferOwnership(orderManagerAddress);
    console.log("VendorRegistry ownership transferred");

    // Save deployment addresses
    const deploymentInfo = {
        network: (await ethers.provider.getNetwork()).name,
        chainId: (await ethers.provider.getNetwork()).chainId,
        deployer: deployer.address,
        contracts: {
            VendorRegistry: vendorRegistryAddress,
            ProductRegistry: productRegistryAddress,
            PlatformTreasury: platformTreasuryAddress,
            OrderManager: orderManagerAddress,
        },
        parameters: {
            adminMetadata: "Base64 Config",
            platformFeePercentage: PLATFORM_FEE_PERCENTAGE / 100,
        },
        timestamp: new Date().toISOString(),
    };

    console.log("\n=== Deployment Summary ===");
    console.log(JSON.stringify(deploymentInfo, null, 2));

    // Save to file
    const fs = require("fs");
    const path = require("path");
    const deploymentsDir = path.join(__dirname, "../deployments");

    if (!fs.existsSync(deploymentsDir)) {
        fs.mkdirSync(deploymentsDir, { recursive: true });
    }

    const filename = `deployment-${Date.now()}.json`;
    fs.writeFileSync(
        path.join(deploymentsDir, filename),
        JSON.stringify(deploymentInfo, null, 2)
    );

    console.log(`\nDeployment info saved to: deployments/${filename}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
