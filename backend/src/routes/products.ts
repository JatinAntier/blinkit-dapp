import { Router } from "express";
import { ProductController } from "../modules/products/product.controller";

const router = Router();
const productController = new ProductController();

router.get("/", productController.getAllProducts.bind(productController));
router.get("/search", productController.searchProducts.bind(productController));
router.get("/categories", productController.getCategories.bind(productController));
router.get("/category/:category", productController.getProductsByCategory.bind(productController));
router.get("/vendor/:vendorId", productController.getProductsByVendor.bind(productController));
router.get("/:productId", productController.getProductById.bind(productController));

export default router;
