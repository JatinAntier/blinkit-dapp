import { Request, Response } from "express";
import { ProductService } from "./product.service";

const productService = new ProductService();

export class ProductController {
    async getAllProducts(req: Request, res: Response) {
        try {
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;
            const available = req.query.available === "true" ? true : req.query.available === "false" ? false : undefined;
            const category = req.query.category as string;

            const result = await productService.getAllProducts(page, pageSize, available, category);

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

    async getProductById(req: Request, res: Response) {
        try {
            const { productId } = req.params;

            const product = await productService.getProductById(productId);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    error: "Product not found",
                });
            }

            res.json({
                success: true,
                data: product,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }

    async getProductsByVendor(req: Request, res: Response) {
        try {
            const { vendorId } = req.params;
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;

            const result = await productService.getProductsByVendor(vendorId, page, pageSize);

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

    async searchProducts(req: Request, res: Response) {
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

            const result = await productService.searchProducts(query, page, pageSize);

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

    async getProductsByCategory(req: Request, res: Response) {
        try {
            const { category } = req.params;
            const page = parseInt(req.query.page as string) || 1;
            const pageSize = parseInt(req.query.pageSize as string) || 20;

            const result = await productService.getProductsByCategory(category, page, pageSize);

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

    async getCategories(req: Request, res: Response) {
        try {
            const categories = await productService.getCategories();

            res.json({
                success: true,
                data: categories,
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                error: error.message,
            });
        }
    }
}
