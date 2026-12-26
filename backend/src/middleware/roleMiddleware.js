module.exports =
  (...roles) =>
  (req, res, next) =>
    req.user.status === "approved" && roles.includes(req.user.role)
      ? next()
      : res.status(403).json({ message: "Access denied" });
