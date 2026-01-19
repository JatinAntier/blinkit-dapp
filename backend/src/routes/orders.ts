import { Router } from "express";
import { OrderController } from "../modules/orders/order.controller";

const router = Router();
const orderController = new OrderController();

router.get("/", orderController.getAllOrders.bind(orderController));
router.get("/stats", orderController.getOrderStats.bind(orderController));
router.get("/:orderId", orderController.getOrderById.bind(orderController));
router.get("/buyer/:buyer", orderController.getOrdersByBuyer.bind(orderController));
router.get("/vendor/:vendorId", orderController.getOrdersByVendor.bind(orderController));

export default router;
