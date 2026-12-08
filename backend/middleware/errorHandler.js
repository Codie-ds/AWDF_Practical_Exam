export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Validation failed.", errors: Object.values(err.errors).map(e => e.message) });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with this value already exists." });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID format." });
  }
  const status = err.statusCode || 500;
  return res.status(status).json({ success: false, message: status === 500 ? "Internal server error." : err.message });
}
