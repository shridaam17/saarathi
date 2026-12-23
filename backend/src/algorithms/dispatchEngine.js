const { createAssignmentRecord } = require("./assignmentHistory");

function getEligibleVehicles(vehicles, order) {
    return vehicles.filter(vehicle => {
        const remainingCapacity =
            vehicle.capacity - vehicle.currentLoad;

        return (
            vehicle.status === "available" &&
            remainingCapacity >= order.weight
        );
    });
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;

    const toRadians = degree => degree * Math.PI / 180;

    const dLat = toRadians(lat2 - lat1);
    const dLon = toRadians(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRadians(lat1)) *
        Math.cos(toRadians(lat2)) *
        Math.sin(dLon / 2) ** 2;

    const c = 2 * Math.atan2(
        Math.sqrt(a),
        Math.sqrt(1 - a)
    );

    return R * c;
}

function calculateVehicleScore(vehicle, order) {
    const remainingCapacity =
        vehicle.capacity - vehicle.currentLoad;

    const distance = calculateDistance(
        vehicle.latitude,
        vehicle.longitude,
        order.pickup.latitude,
        order.pickup.longitude
    );

    const distanceScore = 1 / (1 + distance);

    const capacityScore = order.weight / remainingCapacity;

    const score =
        (0.7 * distanceScore) +
        (0.3 * capacityScore);

    return {
        vehicleId: vehicle.id,
        vehicleNumber: vehicle.vehicleNumber,
        distance: Number(distance.toFixed(2)),
        remainingCapacity,
        score: Number(score.toFixed(4))
    };
}

function dispatchOrder(vehicles, order) {
    const eligibleVehicles = getEligibleVehicles(
        vehicles,
        order
    );

    if (eligibleVehicles.length === 0) {
        return {
            success: false,
            message: "No suitable vehicles available"
        };
    }

    const rankedVehicles = eligibleVehicles
        .map(vehicle => calculateVehicleScore(vehicle, order))
        .sort((a, b) => b.score - a.score);

    return {
        success: true,
        assignedVehicle: rankedVehicles[0],
        alternatives: rankedVehicles.slice(1)
    };
}

function assignVehicle(vehicles, order, dispatchResult) {

    if (order.status !== "pending") {
        return {
            success: false,
            message: "Order is not pending"
        };
    }

    if (!dispatchResult.success) {
        return {
            success: false,
            message: "No vehicle available for assignment"
        };
    }

    const selectedVehicleId =
        dispatchResult.assignedVehicle.vehicleId;

    const vehicle = vehicles.find(
        v => v.id === selectedVehicleId
    );

    if (!vehicle) {
        return {
            success: false,
            message: "Vehicle not found"
        };
    }

    const remainingCapacity =
        vehicle.capacity - vehicle.currentLoad;

    if (
        vehicle.status !== "available" ||
        remainingCapacity < order.weight
    ) {
        return {
            success: false,
            message: "Vehicle is no longer eligible. Retry dispatch."
        };
    }

    vehicle.currentLoad += order.weight;
    vehicle.status = "busy";

    order.status = "assigned";
    order.assignedVehicleId = vehicle.id;
    order.assignedAt = new Date();

    const record = createAssignmentRecord(
    order,
    vehicle,
    dispatchResult
    );
    return {
    success: true,
    message: "Vehicle assigned successfully",
    assignment: record
    };
}

module.exports = {
    getEligibleVehicles,
    calculateDistance,
    calculateVehicleScore,
    dispatchOrder,
    assignVehicle
};