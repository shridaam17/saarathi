const { Driver } = require("../models/Driver");
const { createHttpError } = require("../middleware/validate");

/**
 * Register a new driver.
 */
async function createDriver(req, res) {
  const { name, phone, licenseNumber, status } = req.body;
  const driver = await Driver.create({ name, phone, licenseNumber, status });
  res.status(201).json({ success: true, data: driver });
}

/**
 * List drivers with optional status filter.
 */
async function getDrivers(req, res) {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  const drivers = await Driver.find(filter).sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: drivers.length, data: drivers });
}

/**
 * Get a single driver by ID.
 */
async function getDriverById(req, res, next) {
  const driver = await Driver.findById(req.params.id);
  if (!driver) {
    return next(createHttpError(404, "Driver not found"));
  }
  return res.status(200).json({ success: true, data: driver });
}

/**
 * Update a driver's availability status.
 */
async function updateDriverStatus(req, res, next) {
  const driver = await Driver.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!driver) {
    return next(createHttpError(404, "Driver not found"));
  }
  return res.status(200).json({ success: true, data: driver });
}

module.exports = {
  createDriver,
  getDrivers,
  getDriverById,
  updateDriverStatus
};
