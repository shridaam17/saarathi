const mongoose = require("mongoose");

const ORDER_PRIORITIES = ["low", "medium", "high"];
const ORDER_STATUSES = [
  "pending",
  "assigned",
  "in_transit",
  "delivered",
  "rejected",
  "cancelled"
];

const locationPointSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      trim: true,
      default: ""
    },
    lat: {
      type: Number,
      required: [true, "Latitude is required"],
      min: -90,
      max: 90
    },
    lng: {
      type: Number,
      required: [true, "Longitude is required"],
      min: -180,
      max: 180
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    pickupLocation: {
      type: locationPointSchema,
      required: [true, "Pickup location is required"]
    },
    deliveryLocation: {
      type: locationPointSchema,
      required: [true, "Delivery location is required"]
    },
    weightKg: {
      type: Number,
      required: [true, "Package weight (kg) is required"],
      min: [0.1, "Weight must be greater than 0"]
    },
    priority: {
      type: String,
      enum: ORDER_PRIORITIES,
      default: "medium"
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending"
    },
    assignedVehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      default: null
    },
    dispatchReason: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = { Order, ORDER_PRIORITIES, ORDER_STATUSES };
