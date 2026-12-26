function check(condition, message = "Invalid input", status = 400) {
  if (!condition)
    throw Object.assign(new Error(message), { status, handled: true });
}
function errorHandler(err, req, res, next) {
  if (err.code === "ER_DUP_ENTRY")
    return res.status(409).json({ message: "Phone already registered" });
  if (err.handled) return res.status(err.status).json({ message: err.message });
  if (err.status === 400 || err.status === 413)
    return res.status(400).json({ message: "Invalid JSON or oversized body" });
  console.error(err.code || err.name);
  res.status(500).json({ message: "Server error. Please try again." });
}
module.exports = { check, errorHandler };
