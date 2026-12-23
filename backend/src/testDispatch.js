const { vehicles, order } = require("./data/testData");

const { dispatchOrder } = require("./algorithms/dispatchEngine");

const result = dispatchOrder(vehicles, order);

console.log(JSON.stringify(result, null, 2));
