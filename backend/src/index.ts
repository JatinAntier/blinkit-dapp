import express from "express";
import cors from "cors";
import { config } from "./config";
import routes from "./routes";
import { errorHandler } from "./middlewares/errorHandler";
import { eventIndexer } from "./blockchain/eventIndexer";
import prisma from "./db/prisma";

const app = express();

// Middleware
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", routes);

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        // Test database connection
        await prisma.$connect();
        console.log("✅ Database connected");

        // Start event indexer (don't block server startup)
        if (config.contractAddresses.vendorRegistry) {
            eventIndexer.start().then(() => {
                console.log("✅ Event indexer started");
            }).catch(err => {
                console.error("❌ Event indexer failed to start:", err);
            });
        } else {
            console.warn("⚠️  Contract addresses not configured, skipping event indexer");
        }

        // Start HTTP server
        app.listen(config.port, () => {
            console.log(`🚀 Server running on port ${config.port}`);
            console.log(`📡 Environment: ${config.nodeEnv}`);
            console.log(`🔗 Chain ID: ${config.chainId}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

// Graceful shutdown
process.on("SIGINT", async () => {
    console.log("\nShutting down gracefully...");
    eventIndexer.stop();
    await prisma.$disconnect();
    process.exit(0);
});

process.on("SIGTERM", async () => {
    console.log("\nShutting down gracefully...");
    eventIndexer.stop();
    await prisma.$disconnect();
    process.exit(0);
});

startServer();
