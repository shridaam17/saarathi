const express = require("express");
const {
  createVehicle,
  getVehicles,
  getVehicleById,
  assignDriver,
  updateVehicleStatus,
  updateVehicleLocation
} = require("../controllers/vehicleController");
const { VEHICLE_STATUSES } = require("../models/Vehicle");
const { validateObjectId, requireValidStatus } = require("../middleware/validate");

const router = express.Router();

router.post("/", createVehicle);
router.get("/", getVehicles);
router.get("/:id", validateObjectId(), getVehicleById);
router.patch("/:id/assign-driver", validateObjectId(), assignDriver);
router.patch(
  "/:id/status",
  validateObjectId(),
  requireValidStatus(VEHICLE_STATUSES),
  updateVehicleStatus
);
router.patch("/:id/location", validateObjectId(), updateVehicleLocation);

module.exports = router;
