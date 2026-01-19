import { Request, Response } from "express";
import { VendorService } from "./vendor.service";

const vendorService = new VendorService();

export class VendorController {
    async getAllVendors(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;
            const active = req.query.active === "true" ? true : req.query.active === "false" ? false : undefined;

            const result = await vendorService.getAllVendors(page, pageSize, active);

            res.json({
                success: true,
                data: result,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }

    async getVendorById(req: Request, res: Response) {
        try {
            const { vendorId } = req.params;

            const vendor = await vendorService.getVendorById(vendorId);

            if (!vendor) {
                return res.status(404).json({
                    success: false,
                    error: "Vendor not found",
                });
            }

            res.json({
                success: true,
                data: vendor,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }

    async getVendorByOwner(req: Request, res: Response) {
        try {
            const { owner } = req.params;

            const vendor = await vendorService.getVendorByOwner(owner);

            if (!vendor) {
                return res.status(404).json({
                    success: false,
                    error: "Vendor not found",
                });
            }

            res.json({
                success: true,
                data: vendor,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }

    async searchVendors(req: Request, res: Response) {
        try {
            const query = req.query.q as string;
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;

            if (!query) {
                return res.status(400).json({
                    success: false,
                    error: "Search query is required",
                });
            }

            const result = await vendorService.searchVendors(query, page, pageSize);

            res.json({
                success: true,
                data: result,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }

    async getVendorStats(req: Request, res: Response) {
        try {
            const { vendorId } = req.params;

            const stats = await vendorService.getVendorStats(vendorId);

            if (!stats) {
                return res.status(404).json({
                    success: false,
                    error: "Vendor not found",
                });
            }

            res.json({
                success: true,
                data: stats,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }
}
