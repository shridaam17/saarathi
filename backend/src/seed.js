require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { Driver } = require("./models/Driver");
const { Vehicle } = require("./models/Vehicle");
const { Order } = require("./models/Order");

const driversData = [
  { name: "Ramesh Reddy", phone: "9848011001", licenseNumber: "TS09DL2020001", status: "available" },
  { name: "Suresh Goud", phone: "9848011002", licenseNumber: "TS09DL2020002", status: "available" },
  { name: "Mahesh Babu", phone: "9848011003", licenseNumber: "TS09DL2020003", status: "on_trip" },
  { name: "Kiran Kumar", phone: "9848011004", licenseNumber: "TS09DL2020004", status: "available" },
  { name: "Anil Sharma", phone: "9848011005", licenseNumber: "TS09DL2020005", status: "available" },
  { name: "Prakash Rao", phone: "9848011006", licenseNumber: "TS09DL2020006", status: "on_trip" },
  { name: "Venkat Naidu", phone: "9848011007", licenseNumber: "TS09DL2020007", status: "available" },
  { name: "Imran Khan", phone: "9848011008", licenseNumber: "TS09DL2020008", status: "available" },
  { name: "Srikanth Varma", phone: "9848011009", licenseNumber: "TS09DL2020009", status: "available" },
  { name: "Deepak Yadav", phone: "9848011010", licenseNumber: "TS09DL2020010", status: "off_duty" }
];

function buildVehiclesData(drivers) {
  return [
    // 3 Trucks (high capacity, max 4000 kg so 5000 kg order tests capacity constraint)
    {
      registrationNumber: "TS09TR1001",
      type: "truck",
      capacityKg: 2500,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.4486, lng: 78.3908 }, // Madhapur
      driver: drivers[0]._id
    },
    {
      registrationNumber: "TS09TR1002",
      type: "truck",
      capacityKg: 4000,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.4399, lng: 78.4983 }, // Secunderabad
      driver: drivers[1]._id
    },
    {
      registrationNumber: "TS09TR1003",
      type: "truck",
      capacityKg: 3000,
      currentLoadKg: 1200,
      status: "in_transit",
      location: { lat: 17.3457, lng: 78.5522 }, // LB Nagar
      driver: drivers[2]._id
    },

    // 4 Vans (medium capacity)
    {
      registrationNumber: "TS09VN2001",
      type: "van",
      capacityKg: 1200,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.4156, lng: 78.4347 }, // Banjara Hills
      driver: drivers[3]._id
    },
    {
      registrationNumber: "TS09VN2002",
      type: "van",
      capacityKg: 1000,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.4401, lng: 78.3489 }, // Gachibowli
      driver: drivers[4]._id
    },
    {
      registrationNumber: "TS09VN2003",
      type: "van",
      capacityKg: 1500,
      currentLoadKg: 700,
      status: "assigned",
      location: { lat: 17.4948, lng: 78.3996 }, // Kukatpally
      driver: drivers[5]._id
    },
    {
      registrationNumber: "TS09VN2004",
      type: "van",
      capacityKg: 800,
      currentLoadKg: 0,
      status: "maintenance",
      location: { lat: 17.4065, lng: 78.5591 }, // Uppal
      driver: null
    },

    // 3 Bikes (low capacity)
    {
      registrationNumber: "TS09BK3001",
      type: "bike",
      capacityKg: 100,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.4375, lng: 78.4482 }, // Ameerpet
      driver: drivers[6]._id
    },
    {
      registrationNumber: "TS09BK3002",
      type: "bike",
      capacityKg: 50,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.4319, lng: 78.4071 }, // Jubilee Hills
      driver: drivers[7]._id
    },
    {
      registrationNumber: "TS09BK3003",
      type: "bike",
      capacityKg: 30,
      currentLoadKg: 0,
      status: "available",
      location: { lat: 17.3616, lng: 78.4747 }, // Charminar
      driver: drivers[8]._id
    }
  ];
}

const ordersData = [
  // O1: 500 kg, High — Easy assignment
  {
    pickupLocation: { address: "Banjara Hills, Hyderabad", lat: 17.4156, lng: 78.4347 },
    deliveryLocation: { address: "Madhapur, Hyderabad", lat: 17.4486, lng: 78.3908 },
    weightKg: 500,
    priority: "high",
    status: "pending"
  },
  // O2: 2,000 kg, Medium — Requires truck
  {
    pickupLocation: { address: "Secunderabad, Hyderabad", lat: 17.4399, lng: 78.4983 },
    deliveryLocation: { address: "Gachibowli, Hyderabad", lat: 17.4401, lng: 78.3489 },
    weightKg: 2000,
    priority: "medium",
    status: "pending"
  },
  // O3: 100 kg, Low — Small delivery
  {
    pickupLocation: { address: "Ameerpet, Hyderabad", lat: 17.4375, lng: 78.4482 },
    deliveryLocation: { address: "Jubilee Hills, Hyderabad", lat: 17.4319, lng: 78.4071 },
    weightKg: 100,
    priority: "low",
    status: "pending"
  },
  // O4: 5,000 kg, High — Capacity constraint (no vehicle >= 5000 kg)
  {
    pickupLocation: { address: "Shamshabad, Hyderabad", lat: 17.2403, lng: 78.4294 },
    deliveryLocation: { address: "Uppal, Hyderabad", lat: 17.4065, lng: 78.5591 },
    weightKg: 5000,
    priority: "high",
    status: "pending"
  },
  // O5: 1,000 kg, Medium — Test vehicle availability
  {
    pickupLocation: { address: "Kukatpally, Hyderabad", lat: 17.4948, lng: 78.3996 },
    deliveryLocation: { address: "LB Nagar, Hyderabad", lat: 17.3457, lng: 78.5522 },
    weightKg: 1000,
    priority: "medium",
    status: "pending"
  }
];

async function seedDatabase() {
  const connected = await connectDB();
  if (!connected) {
    console.error("Cannot seed database without a valid MONGO_URI in backend/.env");
    process.exit(1);
  }

  try {
    await Promise.all([
      Order.deleteMany({}),
      Vehicle.deleteMany({}),
      Driver.deleteMany({})
    ]);

    const drivers = await Driver.insertMany(driversData);
    const vehicles = await Vehicle.insertMany(buildVehiclesData(drivers));
    const orders = await Order.insertMany(ordersData);

    console.log(
      `Seeded successfully: ${drivers.length} drivers, ${vehicles.length} vehicles, ${orders.length} orders`
    );
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
