import { Router } from "express";
import { VendorController } from "../modules/vendors/vendor.controller";

const router = Router();
const vendorController = new VendorController();

router.get("/", vendorController.getAllVendors.bind(vendorController));
router.get("/search", vendorController.searchVendors.bind(vendorController));
router.get("/:vendorId", vendorController.getVendorById.bind(vendorController));
router.get("/:vendorId/stats", vendorController.getVendorStats.bind(vendorController));
router.get("/owner/:owner", vendorController.getVendorByOwner.bind(vendorController));

export default router;
