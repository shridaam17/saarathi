const vehicles = [
    {
        id: 1,
        vehicleNumber: "TS09AB1001",
        type: "truck",
        capacity: 5000,
        currentLoad: 1000,
        latitude: 17.385,
        longitude: 78.486,
        status: "available"
    },
    {
        id: 2,
        vehicleNumber: "TS09AB1002",
        type: "van",
        capacity: 2000,
        currentLoad: 500,
        latitude: 17.400,
        longitude: 78.490,
        status: "available"
    },
    {
        id: 3,
        vehicleNumber: "TS09AB1003",
        type: "bike",
        capacity: 100,
        currentLoad: 0,
        latitude: 17.390,
        longitude: 78.480,
        status: "busy"
    },
    {
        id: 4,
        vehicleNumber: "TS09AB1004",
        type: "truck",
        capacity: 8000,
        currentLoad: 7000,
        latitude: 17.410,
        longitude: 78.500,
        status: "available"
    }
];

const order = {
    id: 101,
    weight: 1200,
    pickup: {
        latitude: 17.390,
        longitude: 78.485
    },
    destination: {
        latitude: 17.420,
        longitude: 78.510
    },
    priority: "high",
    status: "pending",
    assignedVehicleId: null,
    assignedAt: null,
};

module.exports = { vehicles, order };