import { Request, Response } from "express";
import { OrderService } from "./order.service";

const orderService = new OrderService();

export class OrderController {
    async getAllOrders(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;
            const status = req.query.status ? parseInt(req.query.status as string) : undefined;

            const result = await orderService.getAllOrders(page, pageSize, status);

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

    async getOrderById(req: Request, res: Response) {
        try {
            const { orderId } = req.params;

            const order = await orderService.getOrderById(orderId);

            if (!order) {
                return res.status(404).json({
                    success: false,
                    error: "Order not found",
                });
            }

            res.json({
                success: true,
                data: order,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }

    async getOrdersByBuyer(req: Request, res: Response) {
        try {
            const { buyer } = req.params;
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;

            const result = await orderService.getOrdersByBuyer(buyer, page, pageSize);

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

    async getOrdersByVendor(req: Request, res: Response) {
        try {
            const { vendorId } = req.params;
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;
            const status = req.query.status ? parseInt(req.query.status as string) : undefined;

            const result = await orderService.getOrdersByVendor(vendorId, page, pageSize, status);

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

    async getOrderStats(req: Request, res: Response) {
        try {
            const vendorId = req.query.vendorId as string;

            const stats = await orderService.getOrderStats(vendorId);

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
