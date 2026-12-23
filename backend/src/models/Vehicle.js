const mongoose = require("mongoose");

const VEHICLE_TYPES = ["bike", "van", "truck"];
const VEHICLE_STATUSES = ["available", "assigned", "in_transit", "maintenance"];

const vehicleSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: [true, "Registration number is required"],
      unique: true,
      uppercase: true,
      trim: true
    },
    type: {
      type: String,
      enum: VEHICLE_TYPES,
      required: [true, "Vehicle type is required"]
    },
    capacityKg: {
      type: Number,
      required: [true, "Vehicle capacity (kg) is required"],
      min: [1, "Capacity must be at least 1 kg"]
    },
    currentLoadKg: {
      type: Number,
      default: 0,
      min: [0, "Current load cannot be negative"]
    },
    status: {
      type: String,
      enum: VEHICLE_STATUSES,
      default: "available"
    },
    location: {
      lat: {
        type: Number,
        required: [true, "Vehicle latitude is required"],
        min: -90,
        max: 90
      },
      lng: {
        type: Number,
        required: [true, "Vehicle longitude is required"],
        min: -180,
        max: 180
      }
    },
    driver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Driver",
      default: null
    }
  },
  { timestamps: true }
);

const Vehicle = mongoose.model("Vehicle", vehicleSchema);

module.exports = { Vehicle, VEHICLE_TYPES, VEHICLE_STATUSES };
