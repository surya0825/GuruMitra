const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/mentor");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.get(
  "/mentor/profile",
  auth,
  allowRoles("mentor"),
  wrap(controller.profile),
);
router.put(
  "/mentor/profile",
  auth,
  allowRoles("mentor"),
  wrap(controller.update),
);
router.patch(
  "/mentor/availability",
  auth,
  allowRoles("mentor"),
  wrap(controller.availability),
);
router.get(
  "/mentor/requests",
  auth,
  allowRoles("mentor"),
  wrap(controller.incoming),
);
module.exports = router;
