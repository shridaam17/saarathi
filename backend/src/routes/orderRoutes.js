const express = require("express");
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
} = require("../controllers/orderController");
const { ORDER_STATUSES } = require("../models/Order");
const { validateObjectId, requireValidStatus } = require("../middleware/validate");

const router = express.Router();

router.post("/", createOrder);
router.get("/", getOrders);
router.get("/:id", validateObjectId(), getOrderById);
router.patch(
  "/:id/status",
  validateObjectId(),
  requireValidStatus(ORDER_STATUSES),
  updateOrderStatus
);

module.exports = router;
