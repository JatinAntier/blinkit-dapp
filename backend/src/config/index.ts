import dotenv from "dotenv";

dotenv.config();

interface Config {
    port: number;
    nodeEnv: string;
    databaseUrl: string;
    rpcUrl: string;
    chainId: number;
    contractAddresses: {
        vendorRegistry: string;
        productRegistry: string;
        orderManager: string;
        platformTreasury: string;
    };
    corsOrigin: string;
    jwtSecret: string;
    ipfsGateway: string;
    startBlock: number;
}

export const config: Config = {
    port: parseInt(process.env.PORT || "3001", 10),
    nodeEnv: process.env.NODE_ENV || "development",
    databaseUrl: process.env.DATABASE_URL || "",
    rpcUrl: process.env.RPC_URL || "http://127.0.0.1:8545",
    chainId: parseInt(process.env.CHAIN_ID || "31337", 10),
    contractAddresses: {
        vendorRegistry: process.env.VENDOR_REGISTRY_ADDRESS || "",
        productRegistry: process.env.PRODUCT_REGISTRY_ADDRESS || "",
        orderManager: process.env.ORDER_MANAGER_ADDRESS || "",
        platformTreasury: process.env.PLATFORM_TREASURY_ADDRESS || "",
    },
    corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
    jwtSecret: process.env.JWT_SECRET || "your-secret-key",
    ipfsGateway: process.env.IPFS_GATEWAY || "https://ipfs.io/ipfs/",
    startBlock: parseInt(process.env.START_BLOCK || "0", 10),
};
