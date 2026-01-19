import { Router, Request, Response } from "express";
import vendorRoutes from "./vendors";
import productRoutes from "./products";
import orderRoutes from "./orders";

const router = Router();

router.use("/vendors", vendorRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);

router.get("/health", (req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

router.get("/status", (req: Request, res: Response) => {
    const { config } = require("../config");
    res.json({
        success: true,
        chainId: config.chainId,
        rpcUrl: config.rpcUrl,
        contracts: config.contractAddresses,
        startBlock: config.startBlock,
        nodeEnv: config.nodeEnv
    });
});

export default router;
