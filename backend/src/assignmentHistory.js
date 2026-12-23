const assignmentHistory = [];

function createAssignmentRecord(order, vehicle, dispatchResult) {

    const record = {
        orderId: order.id,
        vehicleId: vehicle.id,
        vehicleNumber: vehicle.vehicleNumber,

        orderWeight: order.weight,

        distance: dispatchResult.assignedVehicle.distance,
        dispatchScore: dispatchResult.assignedVehicle.score,

        assignedAt: new Date(),

        status: "assigned"
    };

    assignmentHistory.push(record);

    return record;
}

function getAssignmentHistory() {
    return assignmentHistory;
}

module.exports = {
    createAssignmentRecord,
    getAssignmentHistory
};