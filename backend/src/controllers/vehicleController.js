const mongoose = require("mongoose");
const { Vehicle } = require("../models/Vehicle");
const { Driver } = require("../models/Driver");
const { createHttpError, isValidCoordinates } = require("../middleware/validate");

/**
 * Register a new vehicle.
 */
async function createVehicle(req, res, next) {
  const { registrationNumber, type, capacityKg, location, status, driver } = req.body;

  if (!isValidCoordinates(location)) {
    return next(createHttpError(400, "Valid location { lat, lng } is required"));
  }

  const vehicle = await Vehicle.create({
    registrationNumber,
    type,
    capacityKg,
    location,
    status,
    driver: driver || null
  });

  return res.status(201).json({ success: true, data: vehicle });
}

/**
 * List vehicles with optional status and type filters.
 */
async function getVehicles(req, res) {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  }
  if (req.query.type) {
    filter.type = req.query.type;
  }

  const vehicles = await Vehicle.find(filter)
    .populate("driver", "name phone licenseNumber status")
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, count: vehicles.length, data: vehicles });
}

/**
 * Get a single vehicle by ID.
 */
async function getVehicleById(req, res, next) {
  const vehicle = await Vehicle.findById(req.params.id).populate(
    "driver",
    "name phone licenseNumber status"
  );
  if (!vehicle) {
    return next(createHttpError(404, "Vehicle not found"));
  }
  return res.status(200).json({ success: true, data: vehicle });
}

/**
 * Assign an available driver to a vehicle.
 */
async function assignDriver(req, res, next) {
  const { driverId } = req.body;

  if (!driverId || !mongoose.Types.ObjectId.isValid(driverId)) {
    return next(createHttpError(400, "Valid driverId is required"));
  }

  const [vehicle, driver] = await Promise.all([
    Vehicle.findById(req.params.id),
    Driver.findById(driverId)
  ]);

  if (!vehicle) {
    return next(createHttpError(404, "Vehicle not found"));
  }
  if (!driver) {
    return next(createHttpError(404, "Driver not found"));
  }
  if (driver.status !== "available") {
    return next(createHttpError(409, "Driver is not available for assignment"));
  }

  vehicle.driver = driver._id;
  await vehicle.save();

  const populated = await vehicle.populate("driver", "name phone licenseNumber status");
  return res.status(200).json({ success: true, data: populated });
}

/**
 * Update a vehicle's operational status.
 */
async function updateVehicleStatus(req, res, next) {
  const vehicle = await Vehicle.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!vehicle) {
    return next(createHttpError(404, "Vehicle not found"));
  }
  return res.status(200).json({ success: true, data: vehicle });
}

/**
 * Update a vehicle's current coordinates.
 */
async function updateVehicleLocation(req, res, next) {
  if (!isValidCoordinates(req.body)) {
    return next(createHttpError(400, "Valid { lat, lng } coordinates are required"));
  }

  const { lat, lng } = req.body;
  const vehicle = await Vehicle.findByIdAndUpdate(
    req.params.id,
    { location: { lat, lng } },
    { new: true, runValidators: true }
  );

  if (!vehicle) {
    return next(createHttpError(404, "Vehicle not found"));
  }
  return res.status(200).json({ success: true, data: vehicle });
}

module.exports = {
  createVehicle,
  getVehicles,
  getVehicleById,
  assignDriver,
  updateVehicleStatus,
  updateVehicleLocation
};
