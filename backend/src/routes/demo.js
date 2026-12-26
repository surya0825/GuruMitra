const router = require("express").Router();
const { auth } = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const controller = require("../controllers/demo");
const wrap = (fn) => async (req, res, next) => {
  try {
    res.json(await fn(req));
  } catch (e) {
    next(e);
  }
};
router.post(
  "/requests/:id/demo",
  auth,
  allowRoles("mentor", "parent"),
  wrap(controller.plan),
);
router.get(
  "/requests/:id/demos",
  auth,
  allowRoles("mentor", "parent"),
  wrap(controller.all),
);
router.patch(
  "/demos/:id",
  auth,
  allowRoles("mentor", "parent"),
  wrap(controller.update),
);
module.exports = router;
