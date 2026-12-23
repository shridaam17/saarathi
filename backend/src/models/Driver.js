const mongoose = require("mongoose");

const DRIVER_STATUSES = ["available", "on_trip", "off_duty"];

const driverSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Driver name is required"],
      trim: true
    },
    phone: {
      type: String,
      required: [true, "Driver phone number is required"],
      unique: true,
      trim: true
    },
    licenseNumber: {
      type: String,
      required: [true, "License number is required"],
      unique: true,
      uppercase: true,
      trim: true
    },
    status: {
      type: String,
      enum: DRIVER_STATUSES,
      default: "available"
    }
  },
  { timestamps: true }
);

const Driver = mongoose.model("Driver", driverSchema);

module.exports = { Driver, DRIVER_STATUSES };
