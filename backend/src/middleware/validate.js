const mongoose = require("mongoose");

/**
 * Create an Error with an HTTP status code.
 */
function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

/**
 * Middleware to validate that a route parameter is a valid MongoDB ObjectId.
 */
function validateObjectId(paramName = "id") {
  return (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(createHttpError(400, `Invalid ${paramName} format`));
    }
    return next();
  };
}

/**
 * Middleware factory to validate `req.body.status` against an allowed list.
 */
function requireValidStatus(allowedStatuses) {
  return (req, res, next) => {
    const { status } = req.body;
    if (!status || !allowedStatuses.includes(status)) {
      return next(
        createHttpError(
          400,
          `Invalid status. Allowed values: ${allowedStatuses.join(", ")}`
        )
      );
    }
    return next();
  };
}

/**
 * Validate that a location object has finite lat/lng within geographic bounds.
 */
function isValidCoordinates(location) {
  if (!location || typeof location !== "object") {
    return false;
  }
  const { lat, lng } = location;
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

module.exports = {
  createHttpError,
  validateObjectId,
  requireValidStatus,
  isValidCoordinates
};
