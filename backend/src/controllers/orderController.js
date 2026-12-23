const { Order } = require("../models/Order");
const { createHttpError, isValidCoordinates } = require("../middleware/validate");

/**
 * Create a new delivery order.
 */
async function createOrder(req, res, next) {
  const { pickupLocation, deliveryLocation, weightKg, priority } = req.body;

  if (!isValidCoordinates(pickupLocation) || !isValidCoordinates(deliveryLocation)) {
    return next(
      createHttpError(
        400,
        "Valid pickupLocation and deliveryLocation with { lat, lng } are required"
      )
    );
  }

  const order = await Order.create({
    pickupLocation,
    deliveryLocation,
    weightKg,
    priority
  });

  return res.status(201).json({ success: true, data: order });
}

/**
 * List delivery orders with optional status and priority filters.
 */
async function getOrders(req, res) {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.priority) {
    filter.priority = req.query.priority;
  }

  const orders = await Order.find(filter)
    .populate("assignedVehicle", "registrationNumber type status location")
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: orders.length, data: orders });
}

/**
 * Get a single delivery order by ID.
 */
async function getOrderById(req, res, next) {
  const order = await Order.findById(req.params.id).populate(
    "assignedVehicle",
    "registrationNumber type status location"
  );
  if (!order) {
    return next(createHttpError(404, "Order not found"));
  }
  return res.status(200).json({ success: true, data: order });
}

/**
 * Update a delivery order's status.
 */
async function updateOrderStatus(req, res, next) {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!order) {
    return next(createHttpError(404, "Order not found"));
  }
  return res.status(200).json({ success: true, data: order });
}

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
};
