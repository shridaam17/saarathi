const express = require("express");
const {
  createDriver,
  getDrivers,
  getDriverById,
  updateDriverStatus
} = require("../controllers/driverController");
const { DRIVER_STATUSES } = require("../models/Driver");
const { validateObjectId, requireValidStatus } = require("../middleware/validate");

const router = express.Router();

router.post("/", createDriver);
router.get("/", getDrivers);
router.get("/:id", validateObjectId(), getDriverById);
router.patch(
  "/:id/status",
  validateObjectId(),
  requireValidStatus(DRIVER_STATUSES),
  updateDriverStatus
);

module.exports = router;
